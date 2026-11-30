param([ValidateSet("Check","Full")][string]$Mode="Full")
$ErrorActionPreference="Stop"
$project=Split-Path $PSScriptRoot -Parent
$stamp=Get-Date -Format "yyyyMMdd-HHmmss-fff"
$raw=Join-Path $project "Raw"
$blend=Join-Path $raw "campus-v3.blend"
$blender=(Get-Command blender -ErrorAction SilentlyContinue).Source
if (!$blender) { $blender="C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" }
if (!(Test-Path $blend)) { throw "Missing editable campus-v3.blend" }
$work=New-Item -ItemType Directory -Path (Join-Path $raw "review-$stamp")
$framePrefix=Join-Path $work.FullName "frame_"
if ($Mode -eq "Check") {
    & $blender -b $blend --python-expr "import bpy; bpy.context.scene.render.resolution_percentage=25" -o $framePrefix -f 368
    if ($LASTEXITCODE) { throw "Blender verification failed" }
    return
}
& $blender -b $blend -o $framePrefix -a
if ($LASTEXITCODE) { throw "Blender animation failed" }
$output=Join-Path (Join-Path $project "Rendered") "liking-gap-blender-draft-$stamp.mp4"
Push-Location $project
try {
    & ffmpeg -v error -n -framerate 30 -start_number 1 -i (Join-Path $work.FullName "frame_%04d.png") -i "Raw/mix.wav" -vf "ass=Raw/captions.ass:fontsdir=../../tools/fonts" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $output
    if ($LASTEXITCODE) { throw "Audio and caption finishing failed" }
    Write-Host $output
} finally { Pop-Location }
