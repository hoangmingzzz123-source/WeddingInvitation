// The product owner explicitly retired the five generated WAV tracks.
// Verify all OTHER bytes in archived official markup against the original
// fingerprints, substituting only the retired default audio src for hashing.
export function oldAudioMarkup(markup,design,interaction){
  const previous=interaction?.track??(design.family==='cinema'?'cinematic':design.family==='heritage'?'heritage':design.family==='editorial'?'jazz':['botanical','playful','destination'].includes(design.family)?'acoustic':'piano');
  return markup.replace(/(<audio\b[^>]*\bsrc=")\/audio\/(?:Le_duong|goi_con_tim_lam_qua)\.mp3(")/g,'$1/audio/signature-v6/'+previous+'.wav$2');
}
