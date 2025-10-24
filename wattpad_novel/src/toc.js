/*
 * toc.js
 *
 * Parses the table of contents from a Wattpad story page. It extracts all
 * chapter links from the list under the `ul[aria-label=story-parts]` element.
 * Each chapter is returned with its display name and URL. If the list is
 * missing, a fallback entry is returned for the current story.
 */

function execute(url) {
  // Fetch the story page
  var res = fetch(url);
  if (!res || !res.ok) {
    return Response.error("Unable to load table of contents: " + url);
  }
  var html = "";
  try {
    html = res.text();
  } catch (e) {
    return Response.error("Failed to read HTML: " + url);
  }
  var doc = Html.parse(html);
  var list = [];
  try {
    var anchors = doc.select("ul[aria-label=story-parts] li a");
    for (var i = 0; i < anchors.size(); i++) {
      var a = anchors.get(i);
      var name = a.text().trim();
      var href = a.attr("href");
      if (!href) continue;
      list.push({
        name: name,
        url: href,
        host: "www.wattpad.com"
      });
    }
  } catch (ex) {
    // ignore and fallback
  }
  if (list.length === 0) {
    // Fallback: return the story itself as a single entry
    list.push({ name: "Story", url: url, host: "www.wattpad.com" });
  }
  return Response.success(list);
}
