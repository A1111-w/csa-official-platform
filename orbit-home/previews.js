"use strict";

// Use the browser's image loader for early discovery, responsive painting and
// lazy project thumbnails. The artwork is useful even if JS never executes.
function decodedArt(image,name) {
  return new Promise(resolve=>{
    function done(){
      image.removeEventListener("load",done);
      image.removeEventListener("error",done);
      if (image.naturalWidth) {
        image.dataset.surface=name;
        image.dataset.resolved=image.naturalWidth+"x"+image.naturalHeight;
        resolve(true);
      } else {
        image.dataset.unavailable=name;
        resolve(false);
      }
    }
    if(image.complete)done();
    else {
      image.addEventListener("load",done,{once:true});
      image.addEventListener("error",done,{once:true});
    }
  });
}
const stationReady=decodedArt(document.querySelector("#island"),"island");
document.querySelectorAll("img[data-project]").forEach(image=>decodedArt(image,image.dataset.project));
