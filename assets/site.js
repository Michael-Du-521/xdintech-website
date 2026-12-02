/* File previews keep their relative index.html links. Use clean URLs on the official host. */
if (window.location.hostname === "www.xdintech.cn") {
  for (const link of document.querySelectorAll("a[data-route]")) {
    const route = link.dataset.route;
    if (route.startsWith("/") && !route.startsWith("//")) link.href = route;
  }
}
