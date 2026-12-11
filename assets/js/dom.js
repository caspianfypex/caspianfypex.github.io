// dom.js - small helper shared by the page scripts (classic pages and the game's modules)

window.dom = {
  /** Create an element with an optional class name and text. Text is set with textContent. */
  el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
};
