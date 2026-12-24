// A page this app draws needs a recent WebView. Written for old ones, so that they can read it.
if (!([].at && window.HTMLDialogElement && window.CSS && CSS.supports('inset', '0') && CSS.supports('aspect-ratio', '1'))) {
  var fr = /^fr/.test(navigator.language);
  document.body.innerHTML = '<p style="padding:2rem 1.25rem;font-size:1.125rem;line-height:1.5">' + (fr ? 'Grapheion a besoin d’un Android System WebView plus récent. Mettez-le à jour dans le Play Store, puis rouvrez l’application.' : 'Grapheion needs a newer Android System WebView. Update it in the Play Store, then open the app again.') + '</p>';
}
