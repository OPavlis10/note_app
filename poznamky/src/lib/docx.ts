/**
 * Převod DOCX na HTML pomocí mammoth.js (prohlížečová sestava).
 * Knihovna se načítá líně, aby nezatěžovala start aplikace.
 */
export async function docxToHtml(file: File): Promise<string> {
  const mammoth = (await import('mammoth/mammoth.browser.js')).default
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.convertToHtml(
    { arrayBuffer },
    {
      styleMap: [
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
        "p[style-name='Quote'] => blockquote:fresh",
        'u => u',
      ],
      // Obrázky z DOCX se do textu nevkládají, aby obsah poznámky nenarostl;
      // původní soubor zůstává v přílohách.
      convertImage: mammoth.images.imgElement(() => Promise.resolve({ src: '' })),
    },
  )
  return result.value.replace(/<img[^>]*src=""[^>]*>/g, '')
}
