function execute() {
  /*
   * This function returns a list of discovery tabs for Wattpad. Each tab
   * corresponds to a JSON API endpoint. The `homecontent.js` script will
   * consume these endpoints and return a list of stories. We include a
   * generic trending list and several genre-specific searches using the v4
   * search API. Users can scroll for more results via pagination.
   */
  return Response.success([
    { title: "Trending", input: "https://www.wattpad.com/v4/stories?offset=0&limit=20", script: "homecontent.js" },
    { title: "Romance", input: "https://www.wattpad.com/v4/search/stories?query=romance&offset=0&limit=20", script: "homecontent.js" },
    { title: "Fanfiction", input: "https://www.wattpad.com/v4/search/stories?query=fanfiction&offset=0&limit=20", script: "homecontent.js" },
    { title: "Fantasy", input: "https://www.wattpad.com/v4/search/stories?query=fantasy&offset=0&limit=20", script: "homecontent.js" }
  ]);
}
