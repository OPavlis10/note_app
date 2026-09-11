/**
 * Vstupní bod webového workeru pro pdf.js. Polyfill musí být načten i tady,
 * protože worker má vlastní běhové prostředí.
 */
import './polyfills'
import 'pdfjs-dist/build/pdf.worker.min.mjs'
