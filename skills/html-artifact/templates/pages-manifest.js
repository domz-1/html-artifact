// Ordered page registry & prototype links for HTML Artifact (file:// & http:// safe)
window.CANVAS_CONFIG = {
  title: "HTML Artifact Project",
  snap: 20
};

window.CANVAS_MANIFEST = [
  {
    id: "home",
    title: "Home",
    file: "./pages/01-home.html",
    width: 1440,
    height: 900,
    device: "desktop",
    links: [{ to: "detail", label: "Explore" }],
    x: 0,
    y: 0
  },
  {
    id: "detail",
    title: "Detail",
    file: "./pages/02-detail.html",
    width: 1440,
    height: 900,
    device: "desktop",
    links: [{ to: "home", label: "Back" }],
    x: 1536,
    y: 0
  }
];
