// Página puente de la invitación de MUCA Agro. NO usa la invitación: sólo arma el enlace a la app. Los previsualizadores de correo
// abren los enlaces para «revisarlos»; si esta página canjeara el token al cargar, la invitación llegaría gastada.
// El token viaja en el fragmento (#), que el navegador no manda al servidor. Mismas reglas que enlaceDeLaApp de statika-agro (apps/web/src/lib/invitacion.ts).
(function () {
  function enlaceDeLaApp(fragmento) {
    var p = new URLSearchParams(String(fragmento || '').replace(/^#/, ''));
    var hash = p.getAll('token_hash');
    var tipo = p.getAll('type');
    if (hash.length !== 1 || !/^[A-Za-z0-9._~-]{8,512}$/.test(hash[0]) || tipo.length !== 1 || tipo[0] !== 'invite') return null;
    return 'statika-agro://invitacion?token_hash=' + hash[0] + '&type=invite';
  }
  if (typeof module !== 'undefined') { module.exports = enlaceDeLaApp; return; }
  var enlace = enlaceDeLaApp(window.location.hash);
  document.getElementById(enlace ? 'valida' : 'incompleta').hidden = false;
  if (enlace) document.getElementById('abrir').href = enlace;
})();
