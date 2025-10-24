/*
 * detail.js
 *
 * Retrieves metadata for a Wattpad story by loading its HTML page and
 * extracting structured data from the embedded JSON-LD as well as meta tags.
 * It also builds a list of genre scripts from the story's keywords/tags.
 */

function slugify(text) {
  // Convert a tag into a slug by replacing non-alphanumeric characters with dashes
  var t = (text || "").toLowerCase();
  t = t.replace(/[^a-z0-9]+/g, "-");
  t = t.replace(/^-+|-+$/g, "");
  return t;
}

function execute(url) {
  // Normalize URL (strip trailing slash)
  if (url.endsWith("/")) {
    url = url.substring(0, url.length - 1);
  }
  var res = fetch(url);
  if (!res || !res.ok) {
    return Response.error("Unable to load story page: " + url);
  }
  var html;
  try {
    html = res.text();
  } catch (e) {
    return Response.error("Failed to read HTML: " + url);
  }
  var doc = Html.parse(html);
  var ld;
  var data = {};
  // Attempt to parse JSON-LD metadata
  try {
    ld = doc.select("script[type=application/ld+json]").first();
    if (ld) {
      var jsonText = ld.text();
      data = JSON.parse(jsonText);
    }
  } catch (ex) {
    // ignore parse errors
    data = {};
  }
  var name = data.name || data.headline || "";
  var cover = data.image || data.thumbnailUrl || "";
  var author = "";
  if (data.author && typeof data.author === "object") {
    author = data.author.name || "";
  }
  var description = data.description || "";
  // fallback to meta description
  if (!description) {
    var metaDesc = doc.select("meta[name=description]").first();
    if (metaDesc) {
      description = metaDesc.attr("content");
    }
  }
  // detail text: we reuse description as detailed information
  var detailText = description;
  // Determine ongoing status; Wattpad's JSON does not expose completion flag in ld+json.
  var ongoing = true;
  // Build genres from keywords
  var keywords = [];
  if (data.keywords) {
    // keywords may be comma separated or space separated; split on comma
    keywords = data.keywords.split(/[,\s]+/);
  } else {
    // fallback: meta keywords
    var metaKw = doc.select("meta[name=keywords]").first();
    if (metaKw) {
      keywords = metaKw.attr("content").split(/[,\s]+/);
    }
  }
  var genres = [];
  var added = {};
  for (var i = 0; i < keywords.length; i++) {
    var tag = keywords[i].trim();
    if (!tag) continue;
    // avoid duplicates
    var lower = tag.toLowerCase();
    if (added[lower]) continue;
    added[lower] = true;
    // Build search URL for this tag
    var searchUrl = "https://www.wattpad.com/v4/search/stories?query=" + encodeURIComponent(tag) + "&offset=0&limit=20";
    genres.push({ title: tag, input: searchUrl, script: "homecontent.js" });
  }
  return Response.success({
    name: name.trim(),
    cover: cover,
    host: "www.wattpad.com",
    author: author.trim(),
    description: description.trim(),
    detail: detailText.trim(),
    ongoing: ongoing,
    genres: genres
  });
}
