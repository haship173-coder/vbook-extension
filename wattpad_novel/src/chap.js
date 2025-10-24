/*
 * chap.js
 *
 * Fetches the content of an individual Wattpad part (chapter) via the
 * apiv2/storytext endpoint. The part ID is extracted from the URL. The
 * returned HTML is cleaned to allow only a limited set of tags.
 */

function execute(url) {
  // Extract the numeric part ID from the URL
  var idMatch = (url || "").match(/(\d+)/);
  if (!idMatch) {
    return Response.error("Invalid chapter URL: " + url);
  }
  var partId = idMatch[1];
  var api = "https://www.wattpad.com/apiv2/storytext?id=" + partId;
  var res = fetch(api);
  if (!res || !res.ok) {
    return Response.error("Unable to load chapter content: " + api);
  }
  var content;
  try {
    content = res.text();
  } catch (e) {
    return Response.error("Failed to read chapter content");
  }
  // Clean HTML: keep basic text formatting
  var cleaned = Html.clean(content, [
    "p", "div", "br", "b", "i", "em", "strong", "span", "ul", "ol", "li", "h3", "h4"
  ]);
  return Response.success(cleaned);
}
