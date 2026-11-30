param(
    [ValidateSet('All', 'Stills', 'Preview', 'Final')]
    [string]$Phase = 'All'
)

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$Blender = Get-ChildItem 'C:\Program Files\Blender Foundation\*\blender.exe' |
    Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
if (!$Blender) { $Blender = (Get-Command blender.exe).Source }

function Invoke-Checked($Program, [string[]]$Arguments) {
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program exited with code $LASTEXITCODE." }
}

if ($Phase -eq 'All') {
    Invoke-Checked python @('Claude/prepare.py')
    Invoke-Checked node @('../../blender/export.mjs', 'Raw/plan')
}

$Frames = Get-Content Raw/plan/frames.json -Raw | ConvertFrom-Json
if (!$Frames -or $Frames[0].f -ne 0 -or $Frames[-1].f -ne ($Frames.Count - 1)) {
    throw 'The exported frame plan must cover a contiguous sequence starting at zero.'
}
$Last = $Frames[-1].f
$PlanHash = (Get-FileHash Raw/plan/frames.json).Hash.Substring(0, 12)
$SceneHash = (Get-FileHash Claude/scene.py).Hash.Substring(0, 12)
$Build = "$PlanHash-$SceneHash"
$Proxy = "Raw/proxy-native/$Build"
$RenderedFrames = "Raw/frames/$Build"
$Base = @('-b', '--python-exit-code', '1', '-t', '6', '-P', 'Claude/scene.py', '--',
          '--data', 'Raw/plan', '--engine', 'EEVEE', '--ink', '1.55')

if ($Phase -in @('All', 'Stills')) {
    $Midframes = ($Frames | Group-Object sid | ForEach-Object { $_.Group[[int][Math]::Floor($_.Count / 2)].f }) -join ','
    Invoke-Checked $Blender ($Base + @('--out', 'Raw/stills', '--frames', $Midframes, '--samples', '5', '--scale', '0.33333334'))
    Invoke-Checked python @('../../tools/sheet.py', 'Raw/stills', 'Raw/shot-contact.jpg', '8')
}

if ($Phase -in @('All', 'Preview')) {
    Invoke-Checked $Blender ($Base + @('--out', $Proxy, '--frames', "0-$Last", '--samples', '1', '--scale', '0.16666667', '--proxy', '--native', '--resume'))
    Invoke-Checked ffmpeg @('-v', 'error', '-y', '-framerate', '30', '-i', "$Proxy/f%04d.jpg",
                            '-frames:v', ($Last + 1), '-c:v', 'libx264', '-preset', 'fast', '-crf', '16',
                            '-pix_fmt', 'yuv420p', 'Raw/motion-proxy.mp4')
    Invoke-Checked python @('../../tools/study/qa_motion.py', 'Raw/motion-proxy.mp4') |
        Tee-Object -FilePath Raw/motion-qa.txt
    Set-Content -LiteralPath Raw/motion-qa-build.txt -Value $Build -NoNewline
}

if ($Phase -in @('All', 'Final')) {
    if (!(Test-Path Raw/motion-qa-build.txt) -or (Get-Content Raw/motion-qa-build.txt -Raw) -ne $Build -or
        !(Select-String -Path Raw/motion-qa.txt -Pattern '^RESULT: PASS$' -Quiet)) {
        throw 'The full-length motion proxy must pass QA before final rendering.'
    }
    Invoke-Checked $Blender ($Base + @('--out', $RenderedFrames, '--frames', "0-$Last", '--samples', '5', '--scale', '0.66666667', '--native', '--resume'))
    $Images = @(Get-ChildItem -LiteralPath $RenderedFrames -File -Filter 'f*.jpg')
    if ($Images.Count -ne $Frames.Count -or !(Test-Path ("$RenderedFrames/f{0:0000}.jpg" -f $Last))) {
        throw "Expected $($Frames.Count) EEVEE frames and found $($Images.Count)."
    }
    New-Item -ItemType Directory -Path Rendered -Force | Out-Null
    $Title = 'The Lantern That Opened a Bridge'
    $Output = "Rendered/$Title.mp4"
    for ($Version = 2; Test-Path $Output; $Version++) {
        $Output = "Rendered/${Title}_v$Version.mp4"
    }
    $Filter = "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.63/0 1/1',gblur=sigma=9[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=Raw/captions.ass:fontsdir=../../tools/fonts[v]"
    Invoke-Checked ffmpeg @('-hide_banner', '-loglevel', 'error', '-n', '-framerate', '30', '-i', "$RenderedFrames/f%04d.jpg",
                            '-i', 'Raw/mix.wav', '-filter_complex_threads', '2', '-filter_complex', $Filter, '-map', '[v]',
                            '-map', '1:a', '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-c:a', 'aac', '-b:a', '192k',
                            '-shortest', '-movflags', '+faststart', $Output)
    Invoke-Checked ffprobe @('-v', 'error', '-show_entries', 'stream=codec_name,width,height,avg_frame_rate:format=duration,size',
                             '-of', 'json', $Output)
    Write-Output "Finished $Output"
}
