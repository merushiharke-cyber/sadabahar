// Page copy that adapts to the visitor's country.

export function getFeatures(c) {
  return [
    {
      icon: "music",
      title: `${c.music} classics, one continuous flow`,
      text: `A laid-back stream of ${c.music} favourites from the ${c.era}. Press play once and let the old melodies keep coming, like a radio playing in the corner of your favourite ${c.venue}.`,
    },
    {
      icon: "rain",
      title: "Sunny or rainy, your mood",
      text: `Switch between a bright afternoon and a rainy evening at the ${c.venue}. The whole page changes with you: the scenery, the falling rain, and the thunder in the background.`,
    },
    {
      icon: "phone",
      title: "Right in your browser",
      text: "Open the site on your phone or laptop and hit play. There is nothing to install and no account to create. It works on both mobile and desktop.",
    },
  ];
}

export function getFaqs(c) {
  return [
    {
      q: `What is ${c.brand}?`,
      a: `${c.brand} is a small browser-based radio for timeless ${c.music} music. It pairs old favourites with the feel of a sunny afternoon or a rainy evening at a ${c.venue}.`,
    },
    {
      q: "Does changing the mood change my song?",
      a: "No. The mood only changes the scenery, the rain animation and the ambient rain sound. Your music player keeps playing independently.",
    },
    {
      q: "Why can't I hear the rain?",
      a: "Select Rain Mood to start the ambience. Make sure your browser and device volume are turned up. Some browsers only allow sound after you have tapped something on the page.",
    },
    {
      q: `Why am I seeing the ${c.name} version?`,
      a: "We pick a version of the site from the country your connection appears to be in. You can switch at any time with the country menu at the top of the page, and your choice is remembered.",
    },
    {
      q: "Can I listen without creating an account?",
      a: "Yes. There is no sign-up and nothing to install. Open the page and press play.",
    },
    {
      q: "Can I use this on mobile?",
      a: "Yes. It works on phones and desktops, with separate background images for each so it looks right on both.",
    },
  ];
}
