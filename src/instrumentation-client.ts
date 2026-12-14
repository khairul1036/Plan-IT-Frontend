// Some extensions annotate the server HTML before React hydrates it.
// Limit cleanup to the observed dashboard markers in local development.
if (process.env.NODE_ENV === "development" && /^\/dashboard(?:\/|$)/.test(location.pathname)) {
  const body = document.body;
  if (body) {
    for (const name of body.getAttributeNames()) {
      if (name === "bis_register" || name === "cz-shortcut-listen" ||
          /^__processed_[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}__$/.test(name)) {
        body.removeAttribute(name);
      }
    }
    for (const element of body.querySelectorAll('[bis_skin_checked="1"]')) {
      element.removeAttribute("bis_skin_checked");
    }
  }
}
