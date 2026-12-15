# Builds one MP3 per track plus a combined MP3 from final-review-script.txt.
# Usage: powershell -ExecutionPolicy Bypass -File make-audio.ps1 -Ffmpeg <path-to-ffmpeg.exe>
param([string]$Ffmpeg = 'ffmpeg')
Add-Type -AssemblyName System.Speech
$dir = $PSScriptRoot
$out = Join-Path $dir 'mp3'
New-Item -ItemType Directory -Force $out | Out-Null
$lines = Get-Content (Join-Path $dir 'final-review-script.txt') -Encoding UTF8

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
  & $Ffmpeg -y -loglevel error -i $wav -ac 1 -b:a 64k -metadata title="$($t.num) $($t.title)" -metadata album='CPSC 313 Final Review' -metadata track="$([int]$t.num + 1)" $mp3
  Remove-Item $wav
  $list += "file '$($mp3 -replace "'", "'\''")'"
  Write-Output "built $mp3"
}
$listFile = Join-Path $out 'list.txt'
[IO.File]::WriteAllLines($listFile, $list)
& $Ffmpeg -y -loglevel error -f concat -safe 0 -i $listFile -c copy -metadata title='CPSC 313 Final Review (full)' (Join-Path $out '00-FULL - CPSC 313 Final Review.mp3')
Remove-Item $listFile
