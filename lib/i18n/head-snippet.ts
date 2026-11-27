/**
 * Sin dependencias de React: lo importa el layout raíz, que es un Server Component.
 */

export const LANGUAGE_STORAGE_KEY = "paskal_lang"

/**
 * Corre en <head> antes de hidratar: en modo inglés marca <html lang="en"> y oculta el cuerpo
 * hasta la primera pasada de traducción (evita ver el español un instante). Si algo falla, el
 * cuerpo se muestra igual a los 3 s.
 */
export const LANGUAGE_HEAD_SNIPPET = `(function () {
  try {
    if (localStorage.getItem(${JSON.stringify(LANGUAGE_STORAGE_KEY)}) !== "en") return;
    var html = document.documentElement;
    html.lang = "en";
    html.setAttribute("data-i18n-pending", "");
    setTimeout(function () { html.removeAttribute("data-i18n-pending"); }, 3000);
  } catch (e) {}
})();`
