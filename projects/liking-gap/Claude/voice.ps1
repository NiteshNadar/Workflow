param([string]$Folder)
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies System.Speech -TypeDefinition @"
using System;
using System.IO;
using System.Speech.Synthesis;
public class RecordGap {
 public static void Run(string folder){
 string script=File.ReadAllText(Path.Combine(folder,"script.txt")).Trim();
 using(var writer=new StreamWriter(Path.Combine(folder,"Raw/times.tsv")))
 using(var s=new SpeechSynthesizer()){
 s.Rate=1;
 s.SpeakProgress+=(sender,e)=>writer.WriteLine(e.AudioPosition.TotalSeconds.ToString(System.Globalization.CultureInfo.InvariantCulture)+"\t"+e.CharacterPosition+"\t"+e.CharacterCount);
 s.SetOutputToWaveFile(Path.Combine(folder,"Raw/voice.wav")); s.Speak(script);
 }}
}
"@
[RecordGap]::Run((Resolve-Path $Folder).Path)
