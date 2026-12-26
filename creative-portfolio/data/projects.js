/*
  CREATIVE PORTFOLIO CONTENT
  ==========================
  This is the only file you need to edit to change what the Creative
  Portfolio shows. The page design reads everything from here.

  HOW TO ADD A PROJECT
  1. Put the thumbnail (and photo, or local video) in /assets/creative/...
  2. Copy one of the entries below, paste it where you want it in the list,
     and change its details. Order in the list = order on the page.
  3. Give it a unique "id".

  FIELDS
  - title, description: short and plain.
  - subcategory: must match one of the names in the matching "...Categories" list.
  - thumbnail: path to an image, e.g. "/assets/creative/video-editing/reel-1.jpg".
               Leave "" to show a placeholder frame.
  - videoUrl:  a YouTube link, a Vimeo link, or a local file such as
               "/assets/creative/videography/film.mp4". Leave "" for "coming soon".
  - previewUrl (optional): a short, silent .mp4 that plays when someone hovers
               the card. Keep it small (2 to 5 seconds, under 2 MB).
  - aspect: "16:9" (landscape), "9:16" (vertical reel), "1:1" or "4:5".
  - software: list only tools you actually used on that project.
  - featured: true shows it in "Featured work" at the top.
  - placeholder: true marks a sample entry. Delete these as you add real work.

  PHOTOS
  - image: the full-size photo shown in the lightbox.
  - thumbnail: a smaller copy for the grid (around 1000px wide). If "", "image" is used.
  - width / height: the photo's pixel size, so the grid doesn't jump while loading.
*/

window.CREATIVE_DATA = {

  profile: {
    name: "Abhishek Masand",
    email: "abhishekmasand2@gmail.com",
    phone: "+91 87005 11396",
    instagramUrl: "https://www.instagram.com/am_shotz_/",
    instagramHandle: "@am_shotz_",
    linkedinUrl: "" // add your LinkedIn profile link here to show the LinkedIn button
  },

  showreel: {
    videoUrl: "",    // YouTube / Vimeo / .mp4 link for the "Play showreel" button
    previewUrl: "",  // optional short silent .mp4 that loops behind the hero
    poster: ""       // optional still image for the hero background
  },

  /*
    SELECTED CLIENTS & COLLABORATIONS
    - Order in the list = order on the page.
    - instagram: full profile link, or "" to show the name without a link.
    - logo: optional path to a logo image (SVG or transparent PNG), e.g.
      "/assets/creative/clients/oreeva.svg". Leave "" to show the name in type.
  */
  clients: [
    { id: 1, name: "Wedding Waows", category: "Weddings & Events Content Creation", instagram: "https://www.instagram.com/weddingwaaos/", logo: "" },
    { id: 2, name: "Oreeva", category: "E-commerce / Product", instagram: "https://www.instagram.com/oreeva.in/", logo: "" },
    { id: 3, name: "Soulfreeze India", category: "Food & Beverage", instagram: "https://www.instagram.com/soulfreeze_india/", logo: "" },
    { id: 4, name: "Himadvaya", category: "Travel Lifestyle", instagram: "https://www.instagram.com/himadvaya/", logo: "" },
    { id: 5, name: "Elbe Design Studio", category: "Interior Designer", instagram: "https://www.instagram.com/elbedesignstudio/", logo: "" },
    { id: 6, name: "Nrityakala Studio", category: "Performing Arts", instagram: "https://www.instagram.com/nrityakala.studio/", logo: "" },
    { id: 7, name: "Nimisha Arora", category: "Personal Brand / Dubai Influencer", instagram: "https://www.instagram.com/nimisha_arora22/", logo: "" },
    { id: 8, name: "AdmitArc Consulting", category: "Education Consulting", instagram: "https://www.instagram.com/admitarcconsulting/", logo: "" },
    { id: 9, name: "OMI Insights", category: "Business / Insights", instagram: "https://www.instagram.com/omi_insights/", logo: "" }
  ],

  videoEditingCategories: ["Instagram Reels", "Cinematic Edits", "Promotional Videos", "Brand Videos", "Travel Videos", "Commercial Edits"],
  photographyCategories: ["Travel Photography", "Portrait Photography", "Street Photography", "Product Photography", "Creative Photography"],
  videographyCategories: ["Cinematic Shoots", "Travel Films", "Event Coverage", "Promotional Shoots", "Short Films"],

  videoEditing: [
    { id: "ve-1", title: "Travel reel", category: "Video Editing", subcategory: "Instagram Reels", aspect: "9:16",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: true, placeholder: true,
      description: "Placeholder. A fast-paced vertical reel cut to music." },
    { id: "ve-2", title: "Cinematic edit", category: "Video Editing", subcategory: "Cinematic Edits", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: true, placeholder: true,
      description: "Placeholder. A mood-driven edit with colour grading and sound design." },
    { id: "ve-3", title: "Product promo", category: "Video Editing", subcategory: "Promotional Videos", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. A short promotional cut built around one product." },
    { id: "ve-4", title: "Brand story", category: "Video Editing", subcategory: "Brand Videos", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. A brand video that tells who they are in under a minute." },
    { id: "ve-5", title: "Weekend trip", category: "Video Editing", subcategory: "Travel Videos", aspect: "9:16",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. A travel edit stitched from a short trip." },
    { id: "ve-6", title: "Commercial spot", category: "Video Editing", subcategory: "Commercial Edits", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. A tight commercial edit for social and web." }
  ],

  photography: [
    { id: "ph-1", title: "Mountain light", category: "Photography", subcategory: "Travel Photography", image: "", thumbnail: "", width: 1200, height: 1500, featured: true, placeholder: true, description: "Placeholder travel photo." },
    { id: "ph-2", title: "Portrait study", category: "Photography", subcategory: "Portrait Photography", image: "", thumbnail: "", width: 1200, height: 1600, featured: false, placeholder: true, description: "Placeholder portrait." },
    { id: "ph-3", title: "City corners", category: "Photography", subcategory: "Street Photography", image: "", thumbnail: "", width: 1600, height: 1067, featured: false, placeholder: true, description: "Placeholder street photo." },
    { id: "ph-4", title: "Product still", category: "Photography", subcategory: "Product Photography", image: "", thumbnail: "", width: 1200, height: 1200, featured: false, placeholder: true, description: "Placeholder product photo." },
    { id: "ph-5", title: "Light and shadow", category: "Photography", subcategory: "Creative Photography", image: "", thumbnail: "", width: 1200, height: 1500, featured: false, placeholder: true, description: "Placeholder creative photo." },
    { id: "ph-6", title: "On the road", category: "Photography", subcategory: "Travel Photography", image: "", thumbnail: "", width: 1600, height: 1067, featured: false, placeholder: true, description: "Placeholder travel photo." },
    { id: "ph-7", title: "Street portrait", category: "Photography", subcategory: "Street Photography", image: "", thumbnail: "", width: 1200, height: 1600, featured: false, placeholder: true, description: "Placeholder street photo." },
    { id: "ph-8", title: "Still life", category: "Photography", subcategory: "Creative Photography", image: "", thumbnail: "", width: 1600, height: 1067, featured: false, placeholder: true, description: "Placeholder creative photo." }
  ],

  videography: [
    { id: "vg-1", title: "Golden hour shoot", category: "Videography", subcategory: "Cinematic Shoots", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: true, placeholder: true,
      description: "Placeholder. A cinematic shoot planned around natural light." },
    { id: "vg-2", title: "Hills travel film", category: "Videography", subcategory: "Travel Films", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. A short travel film shot over a few days." },
    { id: "vg-3", title: "Event highlights", category: "Videography", subcategory: "Event Coverage", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. Highlights coverage of a live event." },
    { id: "vg-4", title: "Promo shoot", category: "Videography", subcategory: "Promotional Shoots", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. A promotional shoot, from shot list to final footage." },
    { id: "vg-5", title: "Short film", category: "Videography", subcategory: "Short Films", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
      description: "Placeholder. A short narrative film." }
  ],

  skills: ["Video Editing", "Colour Grading", "Cinematic Storytelling", "Sound Design", "Visual Composition", "Photography", "Videography", "Creative Direction"],

  // Set show: true only for tools you want listed. No skill levels are shown.
  tools: [
    { name: "Adobe Premiere Pro", show: false },
    { name: "Adobe After Effects", show: false },
    { name: "Adobe Lightroom", show: false },
    { name: "Adobe Photoshop", show: false },
    { name: "DaVinci Resolve", show: false }
  ]
};
