param([ValidateSet('All','Build','Proxy','Final')][string]$Mode='All')

$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$blender=Get-ChildItem 'C:/Program Files/Blender Foundation/*/blender.exe' |
    Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
if (!$blender) { $blender=(Get-Command blender.exe).Source }

function Invoke-Checked($Program,[string[]]$Arguments) {
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program exited with code $LASTEXITCODE." }
}

if ($Mode -in @('All','Build')) {
    Invoke-Checked node @('Claude/visuals.mjs','--cinema')
    $env:PLOTWICK_CINEMA='1'
    Invoke-Checked $blender @('-b','-t','6','--python-exit-code','1','-P','Claude/build_campus.py')
}
if ($Mode -eq 'Build') { return }

$raw='Raw/cinema'
$blend="$raw/campus-cinema.blend"
$hash=(Get-FileHash $blend).Hash.Substring(0,12)
$plan=Get-Content "$raw/frame-plan.json" -Raw | ConvertFrom-Json
$last=$plan.Count
if (!$last -or $plan[-1].t -lt 50) { throw 'The full camera plan is required.' }
$dissolves=@(7,19 | ForEach-Object {
    $shot=$_
    $f=($plan | Where-Object i -eq $shot | Select-Object -First 1).t
    $first=[int][math]::Round($f*30)
    "between(n,$first,$($first+3))"
}) -join '+'
$blendFilter="tmix=frames=5:weights='1 1 2 3 5':enable='$dissolves'"

function Render-Frames($Folder,[int]$Scale,[int]$Samples) {
    $dir=(New-Item -ItemType Directory -Path $Folder -Force).FullName
    $first=1
    while ($first -le $last -and (Test-Path -LiteralPath (Join-Path $dir ('f{0:D4}.jpg' -f $first)))) { $first++ }
    if ($first -le $last) {
        $expr="import bpy;s=bpy.context.scene;s.render.resolution_percentage=$Scale;s.eevee.taa_render_samples=$Samples"
        Invoke-Checked $blender @('-b',$blend,'--python-exit-code','1','-t','6','--python-expr',$expr,
            '-o',(Join-Path $dir 'f'),'-s',$first,'-e',$last,'-a')
    }
    if (@(Get-ChildItem -LiteralPath $dir -Filter 'f*.jpg' -File).Count -ne $last) { throw 'Blender did not write every planned frame.' }
}

if ($Mode -in @('All','Proxy')) {
    Render-Frames "$raw/proxy-$hash" 25 3
    Invoke-Checked ffmpeg @('-v','error','-y','-framerate','30','-start_number','1','-i',"$raw/proxy-$hash/f%04d.jpg",
        '-vf',$blendFilter,'-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',"$raw/motion-proxy.mp4")
    Invoke-Checked python @('../../tools/study/qa_motion.py',"$raw/motion-proxy.mp4") |
        Tee-Object -FilePath "$raw/motion-qa.txt"
    Set-Content -LiteralPath "$raw/qa-build.txt" -Value $hash -NoNewline
}

if ($Mode -in @('All','Final')) {
    if (!(Test-Path "$raw/qa-build.txt") -or (Get-Content "$raw/qa-build.txt" -Raw) -ne $hash -or
        !(Select-String -Path "$raw/motion-qa.txt" -Pattern '^RESULT: PASS$' -Quiet)) {
        throw 'Review the full-length Blender motion proxy before final rendering.'
    }
    Render-Frames "$raw/frames-$hash" 100 8
    $output='Rendered/liking-gap-cinema.mp4'
    for($i=2; Test-Path $output; $i++) { $output="Rendered/liking-gap-cinema-v$i.mp4" }
    $filter="[0:v]$blendFilter,format=gbrp,split[base][high];[high]curves=all='0/0 0.72/0 1/1',gblur=sigma=9[glow];[base][glow]blend=all_mode=screen:all_opacity=0.18,format=yuv420p,ass=Raw/captions.ass:fontsdir=../../tools/fonts[v]"
    Invoke-Checked ffmpeg @('-v','error','-n','-framerate','30','-start_number','1','-i',"$raw/frames-$hash/f%04d.jpg",
        '-i','Raw/mix.wav','-filter_complex_threads','2','-filter_complex',$filter,'-map','[v]','-map','1:a',
        '-c:v','libx264','-crf','17','-preset','fast','-c:a','aac','-b:a','192k','-movflags','+faststart',$output)
    Invoke-Checked ffprobe @('-v','error','-show_entries','stream=codec_name,width,height,avg_frame_rate,nb_frames:format=duration,size',
        '-of','json',$output)
    Write-Output "Finished $output"
}
