// What the app says about a phone, said about a computer.
Object.assign(SAY.en, {
  safeHow: 'Your documents are kept in this browser. Without a copy, they are lost if you clear its data or change computers. A copy also opens on your phone.',
  noRoom: 'The browser has no more room. Your last change is not saved. Delete a document you do not need, then change a word.',
  working: 'A print window opens. Choose “Save as PDF” there.', dialog: 'No file? Press the button again and choose “Save as PDF” as the printer.',
  fromPdfHow: 'Grapheion reads your old CV on this computer and fills what it recognises.', photoHow: 'It stays on this computer, in your documents.', sendPdf: 'Save the PDF', sendTex: 'Save the LaTeX file',
});
Object.assign(SAY.fr, {
  safeHow: 'Vos documents sont gardés dans ce navigateur. Sans copie, ils sont perdus si vous effacez ses données ou changez d’ordinateur. Une copie s’ouvre aussi sur votre téléphone.',
  noRoom: 'Le navigateur n’a plus de place. Votre dernier changement n’est pas enregistré. Supprimez un document inutile, puis changez un mot.',
  working: 'Une fenêtre d’impression s’ouvre. Choisissez « Enregistrer au format PDF ».', dialog: 'Pas de fichier ? Appuyez à nouveau et choisissez « Enregistrer au format PDF » comme imprimante.',
  fromPdfHow: 'Grapheion lit votre ancien CV sur cet ordinateur et remplit ce qu’il reconnaît.', photoHow: 'Elle reste sur cet ordinateur, dans vos documents.', sendPdf: 'Enregistrer le PDF', sendTex: 'Enregistrer le fichier LaTeX',
});
// A browser puts a file in its downloads; opening and sending it are done from there.
window.addEventListener('DOMContentLoaded', () => { const say = window.tell; window.tell = (text, doing = [], stay) => say(text, doing.filter(([label]) => ![S().see, S().send].includes(label)), stay); });
