# Builds one MP3 per track plus a combined MP3 from a review script.
# Usage: powershell -ExecutionPolicy Bypass -File make-audio.ps1 [-Script final-review-script.txt] [-OutDir mp3] [-Album 'CPSC 313 Final Review'] [-Ffmpeg <path>]
param([string]$Ffmpeg = 'ffmpeg', [string]$Script = 'final-review-script.txt', [string]$OutDir = 'mp3', [string]$Album = 'CPSC 313 Final Review')
Add-Type -AssemblyName System.Speech
$dir = $PSScriptRoot
$out = Join-Path $dir $OutDir
New-Item -ItemType Directory -Force $out | Out-Null
$lines = Get-Content (Join-Path $dir $Script) -Encoding UTF8

$tracks = @(); $cur = $null
foreach ($l in $lines) {
  if ($l -match '^## (\d+) (.+)$') { $cur = @{ num = $matches[1]; title = $matches[2]; body = @() }; $tracks += $cur }
  elseif ($cur) { $cur.body += $l }
}

$list = @()
foreach ($t in $tracks) {
  $pb = New-Object System.Speech.Synthesis.PromptBuilder
  $pb.AppendBreak([TimeSpan]::FromMilliseconds(600))
  foreach ($l in $t.body) {
    if ($l -match '^\[pause (\d+)\]$') { $pb.AppendBreak([TimeSpan]::FromSeconds([int]$matches[1])) }
    elseif ($l.Trim() -eq '') { $pb.AppendBreak([TimeSpan]::FromMilliseconds(500)) }
    else { $pb.AppendText($l); $pb.AppendBreak([TimeSpan]::FromMilliseconds(350)) }
  }
  $pb.AppendBreak([TimeSpan]::FromSeconds(2))
  $wav = Join-Path $out ("$($t.num).wav")
  $s = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $s.SelectVoice('Microsoft Zira Desktop'); $s.Rate = -1
  $s.SetOutputToWaveFile($wav); $s.Speak($pb); $s.Dispose()
  $safe = ($t.title -replace '[^A-Za-z0-9 ,]', '' -replace '\s+', ' ').Trim()
  $mp3 = Join-Path $out ("$($t.num) - $safe.mp3")
  & $Ffmpeg -y -loglevel error -i $wav -ac 1 -b:a 64k -metadata title="$($t.num) $($t.title)" -metadata album="$Album" -metadata track="$([int]$t.num + 1)" $mp3
  Remove-Item $wav
  $list += "file '$($mp3 -replace "'", "'\''")'"
  Write-Output "built $mp3"
}
$listFile = Join-Path $out 'list.txt'
[IO.File]::WriteAllLines($listFile, $list)
& $Ffmpeg -y -loglevel error -f concat -safe 0 -i $listFile -c copy -metadata title="$Album (full)" (Join-Path $out "00-FULL - $Album.mp3")
Remove-Item $listFile
