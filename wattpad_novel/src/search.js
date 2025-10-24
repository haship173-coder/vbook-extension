/*
 * search.js
 *
 * Performs a story search on Wattpad. It constructs a search URL using the
 * provided keyword and passes the request through the same parser used for
 * homecontent. Pagination is handled via the offset parameter.
 */

function parseQuery(url) {
  var q = {};
  var idx = url.indexOf("?");
  if (idx >= 0) {
    var query = url.substring(idx + 1);
    var parts = query.split("&");
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split("=");
      if (kv.length === 2) {
        q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1]);
      }
    }
  }
  return q;
}

function buildNext(url) {
  var idx = url.indexOf("?");
  var base = idx >= 0 ? url.substring(0, idx) : url;
  var params = parseQuery(url);
  var offset = 0;
  var limit = 20;
  if (params.offset) {
    offset = parseInt(params.offset, 10);
    if (isNaN(offset)) offset = 0;
  }
  if (params.limit) {
    limit = parseInt(params.limit, 10);
    if (isNaN(limit) || limit <= 0) limit = 20;
  }
  offset = offset + limit;
  params.offset = String(offset);
  params.limit = String(limit);
  var qs = [];
  for (var key in params) {
    if (params.hasOwnProperty(key)) {
      qs.push(encodeURIComponent(key) + "=" + encodeURIComponent(params[key]));
    }
  }
  return base + "?" + qs.join("&");
}

function execute(key, page) {
  var url;
  if (page && String(page).trim().length > 0) {
    url = page;
  } else {
    // Build search URL using the provided keyword
    var encoded = encodeURIComponent(key);
    url = "https://www.wattpad.com/v4/search/stories?query=" + encoded + "&offset=0&limit=20";
  }
  var response = fetch(url);
  if (!response || !response.ok) {
    return Response.error("Search request failed: " + url);
  }
  var json;
  try {
    json = response.json();
  } catch (e) {
    return Response.error("Invalid JSON: " + url);
  }
  var stories = json.stories || [];
  var items = [];
  for (var i = 0; i < stories.length; i++) {
    var st = stories[i];
    var title = st.title || st.name || "";
    var link = st.url || "";
    var cover = st.cover || st.thumbnailUrl || "";
    var desc = st.description || "";
    items.push({
      name: title.trim(),
      link: link,
      host: "www.wattpad.com",
      cover: cover,
      description: desc.trim()
    });
  }
  var next = null;
  var params = parseQuery(url);
  var limit = params.limit ? parseInt(params.limit, 10) : 20;
  if (!isNaN(limit) && stories.length === limit) {
    next = buildNext(url);
  }
  return Response.success(items, next);
}
