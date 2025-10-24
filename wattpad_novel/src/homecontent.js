/*
 * homecontent.js
 *
 * This script fetches a JSON endpoint (either the trending list or a search
 * endpoint) and returns a list of stories. It handles pagination by
 * incrementing the `offset` query parameter. The API returns a JSON object
 * with a `stories` array. Each story object contains the fields used below.
 */

function parseQuery(url) {
  // Parse the query portion of a URL into an object
  var q = {};
  if (!url) return q;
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
  // Compute next page URL by increasing the offset by limit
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

function execute(url, page) {
  // If a page parameter is provided (non-empty), use it instead of the
  // original URL. This supports infinite scrolling in VBook.
  if (page && String(page).trim().length > 0) {
    url = page;
  }

  var response = fetch(url);
  if (!response || !response.ok) {
    return Response.error("Unable to load list from " + url);
  }
  var json;
  try {
    json = response.json();
  } catch (e) {
    return Response.error("Invalid JSON at " + url);
  }
  var stories = json.stories || [];
  var items = [];
  for (var i = 0; i < stories.length; i++) {
    var st = stories[i];
    var title = st.title || st.name || "";
    var link = st.url || "";
    // Ensure absolute link; wattpad API provides full URL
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
  // Determine if there might be more results. Wattpad API does not return
  // explicit pagination information; we increment the offset by limit. If
  // fewer stories are returned than the limit, assume no more pages.
  var next = null;
  var params = parseQuery(url);
  var limit = params.limit ? parseInt(params.limit, 10) : 20;
  if (!isNaN(limit) && stories.length === limit) {
    next = buildNext(url);
  }
  return Response.success(items, next);
}
