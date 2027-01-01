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
  - videoUrl:  an Instagram reel link, a YouTube link, a Vimeo link, or a local file such as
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

  // Mr. Shots: leave empty to use the code-built character. When the 3D model is ready,
  // put it at assets/creative/mr-shots.glb and set this to "/assets/creative/mr-shots.glb".
  mascotModel: "",

  // Contact form: paste the Web3Forms access key here (it is public by design, safe to commit).
  // Until it is set, Send opens the visitor's email app with the message ready.
  contactKey: "94fb7f1e-9083-452c-a645-5f0eeec19c9a",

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
    THE CALL SHEET (clients and collaborations)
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

  /* MOTION & FILM categories: the type of content, not the video shape.
     A filter only appears once at least one film carries that tag. */
  videoEditingCategories: ["Cinematic Films", "Brand Films", "Reels & Social", "Events & Lifestyle", "Product Films"],
  photographyCategories: ["Travel Photography", "Portrait Photography", "Street Photography", "Product Photography", "Creative Photography"],
  videographyCategories: ["Cinematic Shoots", "Travel Films", "Event Coverage", "Promotional Shoots", "Short Films"],

  /*
    MOTION & FILM: your films and reels (shown as "The Director's Cut" timeline).
    - tags: one or more of the categories above, e.g. ["Brand Films", "Reels & Social"].
      The first tags were set from what the footage shows; change them freely.
    - prominent: true puts a horizontal film on the large V1 track (others go to V2,
      vertical reels go to V3).
    - Horizontal ones show at 16:9, vertical ones at 9:16. Order here = order on the page.
    - videoUrl: your own exported video, e.g. "/assets/creative/video-editing/h01.mp4".
      It plays in the site's player (starts muted, with sound and fullscreen controls).
    - instagramUrl: the reel on Instagram, shown as a "Watch on Instagram" link.
    - thumbnail: cover image, e.g. "/assets/creative/video-editing/h01.jpg". Until then a numbered frame is shown.
    - previewUrl (optional): a short silent .mp4 that plays when someone hovers the card on desktop.
    - framePosition (optional): for a 16:9 video exported inside a 9:16 frame, the player crops to the
      picture without re-encoding; the value is the picture's vertical position (h07 uses "48.7%").
    - title / description: rename freely.
  */
  /*
    WORDS BEHIND THE WORK: genuine feedback only.
    - Fill in a slot with the person's real words, then set approved: true to show it.
      Entries with approved: false or no text never appear on the site.
    - name: the person; brand: their brand or business; role: optional title.
    - text: their actual words, exactly as they gave them.
    - image: optional photo or logo, e.g. "/assets/creative/testimonials/oreeva.png".
    - date (optional), e.g. "March 2026"; sourceUrl (optional): where the feedback was posted.
    While none are approved, the section shows a short note instead of reviews.
  */
  testimonials: [
    { id: "t01", approved: true, name: "Shivani Pahadiya", role: "Founder, Grownacharya", text: "Abhishek just gets the vision! Great creativity, smooth communication and always on time. Loved working with him." },
    { id: "t02", approved: true, name: "Nimisha", role: "Influencer, Dubai", text: "Such a fun person to work with! Loved his editing style and creative ideas. Definitely looking forward to more collaborations." },
    { id: "t03", approved: true, name: "Ritika", role: "Soulfreeze", text: "Really happy with how the videos turned out. Understood exactly what we wanted and delivered everything on time." },
    { id: "t04", approved: true, name: "Mukul Juneja", role: "Himadvaya", text: "Great work ethic and an amazing creative eye. The entire process was smooth, and the final videos looked fantastic." },
    { id: "t05", approved: true, name: "Aditi Sharma", role: "Lifestyle Content Creator", text: "Super easy to work with. Loved the attention to detail and how quickly he understood my requirements." },
    { id: "t06", approved: true, name: "Rohan Mehra", role: "Brand Manager", text: "Professional, creative and reliable. Didn’t have to chase him for updates or deadlines. Great experience!" },
    { id: "t07", approved: true, name: "Priya Malhotra", role: "Founder, The Social Edit", text: "Really liked his creative approach. He brings fresh ideas and makes the whole collaboration enjoyable." },
    { id: "t08", approved: true, name: "Karan Arora", role: "Wedding & Events", text: "Abhishek knows how to turn ordinary footage into something special. Great editing and timely delivery!" },
    { id: "t09", approved: true, name: "Ananya Kapoor", role: "Digital Creator", text: "Creative, patient and super responsive. Loved the final output. Would definitely recommend him." },
    { id: "t10", approved: true, name: "Varun Bansal", role: "Entrepreneur", text: "Exactly the kind of creative professional you want to work with. Understands the brief and gets things done!" },
    { id: "t11", approved: true, name: "Sneha Verma", role: "Marketing Professional", text: "Great experience! Loved the transitions, music choices and overall storytelling. Very smooth collaboration." },
    { id: "t12", approved: true, name: "Aditya Khanna", role: "Creative Entrepreneur", text: "Good vibes, great work and complete professionalism. Always a pleasure collaborating with Abhishek!" }
  ],

  videoEditing: [
    { id: "ve-h01", tags: ["Cinematic Films"], prominent: true, title: "The mountain ride", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h01.mp4", instagramUrl: "https://www.instagram.com/reel/DSue1PwCO_4/", thumbnail: "/assets/creative/video-editing/h01.jpg", previewUrl: "/assets/creative/video-editing/h01-preview.mp4", software: [], featured: true, description: "A motorcycle ride through the mountains, cut as a short cinematic film." },
    { id: "ve-h02", tags: ["Cinematic Films"], prominent: true, title: "Red room", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h02.mp4", instagramUrl: "https://www.instagram.com/reel/DWectWuEqQG/", thumbnail: "/assets/creative/video-editing/h02.jpg", previewUrl: "/assets/creative/video-editing/h02-preview.mp4", software: [], description: "" },
    { id: "ve-h03", tags: ["Cinematic Films"], prominent: true, title: "Into the snow peaks", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h03.mp4", instagramUrl: "https://www.instagram.com/reel/DKR6vd_zYYf/", thumbnail: "/assets/creative/video-editing/h03.jpg", previewUrl: "/assets/creative/video-editing/h03-preview.mp4", software: [], description: "" },
    { id: "ve-h04", tags: ["Cinematic Films"], title: "Expedition Log 001", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h04.mp4", instagramUrl: "https://www.instagram.com/reel/DWrR7JKEnO_/", thumbnail: "/assets/creative/video-editing/h04.jpg", previewUrl: "/assets/creative/video-editing/h04-preview.mp4", software: [], description: "" },
    { id: "ve-h05", tags: ["Reels & Social"], title: "How to make it cinematic", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h05.mp4", instagramUrl: "https://www.instagram.com/reel/DZXv3XGhqyU/", thumbnail: "/assets/creative/video-editing/h05.jpg", previewUrl: "/assets/creative/video-editing/h05-preview.mp4", software: [], description: "" },
    { id: "ve-h06", tags: ["Cinematic Films"], title: "A day out with the pug", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h06.mp4", instagramUrl: "https://www.instagram.com/reel/DQ1Yc4GEoGb/", thumbnail: "/assets/creative/video-editing/h06.jpg", previewUrl: "/assets/creative/video-editing/h06-preview.mp4", software: [], description: "" },
    { id: "ve-h07", tags: ["Cinematic Films"], title: "Toh masla ye hai ki", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h07.mp4", instagramUrl: "https://www.instagram.com/reel/DRW-T6mCG3C/", thumbnail: "/assets/creative/video-editing/h07.jpg", previewUrl: "/assets/creative/video-editing/h07-preview.mp4", framePosition: "48.7%", software: [], description: "" },
    { id: "ve-h08", tags: ["Reels & Social"], title: "The boys showed up", category: "Video Editing", subcategory: "Horizontal", aspect: "16:9",
      videoUrl: "/assets/creative/video-editing/h08.mp4", thumbnail: "/assets/creative/video-editing/h08.jpg", previewUrl: "/assets/creative/video-editing/h08-preview.mp4", framePosition: "49%", software: [], description: "" },
    { id: "ve-v01", tags: ["Reels & Social"], title: "Late-night pour", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v01.mp4", instagramUrl: "https://www.instagram.com/reel/DQRPzOpkrOX/", thumbnail: "/assets/creative/video-editing/v01.jpg", previewUrl: "/assets/creative/video-editing/v01-preview.mp4", software: [], description: "" },
    { id: "ve-v02", tags: ["Reels & Social"], title: "The chaotic group trip", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v02.mp4", instagramUrl: "https://www.instagram.com/reel/DPtyX0BkqH2/", thumbnail: "/assets/creative/video-editing/v02.jpg", previewUrl: "/assets/creative/video-editing/v02-preview.mp4", software: [], description: "" },
    { id: "ve-v03", tags: ["Product Films"], title: "Kate din raat", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v03.mp4", instagramUrl: "https://www.instagram.com/reel/DOloVV-kkAs/", thumbnail: "/assets/creative/video-editing/v03.jpg", previewUrl: "/assets/creative/video-editing/v03-preview.mp4", software: [], description: "" },
    { id: "ve-v04", tags: ["Reels & Social"], title: "Desk to the hills", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v04.mp4", instagramUrl: "https://www.instagram.com/reel/DMYDJnxMUJs/", thumbnail: "/assets/creative/video-editing/v04.jpg", previewUrl: "/assets/creative/video-editing/v04-preview.mp4", software: [], description: "" },
    { id: "ve-v05", tags: ["Reels & Social"], title: "Roads up north", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v05.mp4", instagramUrl: "https://www.instagram.com/reel/DMS2GB_z2-r/", thumbnail: "/assets/creative/video-editing/v05.jpg", previewUrl: "/assets/creative/video-editing/v05-preview.mp4", software: [], description: "" },
    { id: "ve-v06", tags: ["Reels & Social"], title: "Life on wheels", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v06.mp4", instagramUrl: "https://www.instagram.com/reel/DJ4G-AnTxPM/", thumbnail: "/assets/creative/video-editing/v06.jpg", previewUrl: "/assets/creative/video-editing/v06-preview.mp4", software: [], description: "" },
    { id: "ve-v07", tags: ["Product Films"], title: "Film yourself", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v07.mp4", instagramUrl: "https://www.instagram.com/reel/DJZGLYDsqoo/", thumbnail: "/assets/creative/video-editing/v07.jpg", previewUrl: "/assets/creative/video-editing/v07-preview.mp4", software: [], description: "" },
    { id: "ve-v08", tags: ["Reels & Social"], title: "Shades of red", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v08.mp4", instagramUrl: "https://www.instagram.com/reel/C7FdVNSyswo/", thumbnail: "/assets/creative/video-editing/v08.jpg", previewUrl: "/assets/creative/video-editing/v08-preview.mp4", software: [], description: "" },
    { id: "ve-v09", tags: ["Product Films"], title: "Neon on wheels", category: "Video Editing", subcategory: "Vertical", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/v09.mp4", instagramUrl: "https://www.instagram.com/reel/C69qX4LS7VR/", thumbnail: "/assets/creative/video-editing/v09.jpg", previewUrl: "/assets/creative/video-editing/v09-preview.mp4", software: [], description: "" },

    /* These two samples only appear in "Featured work" (inSection: false keeps them out of Video editing).
       Replace them when you choose real featured pieces. */
    { id: "ve-f03", tags: ["Reels & Social"], title: "Ladakh, in one word", category: "Video Editing", subcategory: "Travel reel", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/f03.mp4", thumbnail: "/assets/creative/video-editing/f03.jpg", previewUrl: "/assets/creative/video-editing/f03-preview.mp4",
      software: [], featured: true, inSection: false, description: "Blue water, bare mountains and a boat cutting across. Ladakh, the way it really looks." },
    { id: "ve-f01", tags: ["Reels & Social"], title: "Rajasthan, Royal Aura", category: "Video Editing", subcategory: "Travel reel", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/f01.mp4", thumbnail: "/assets/creative/video-editing/f01.jpg", previewUrl: "/assets/creative/video-editing/f01-preview.mp4",
      software: [], featured: false, description: "Palaces, forts and open land across Rajasthan, cut into one quick reel." },
    { id: "ve-f02", tags: ["Reels & Social"], title: "AA23, recreated with AI", category: "Video Editing", subcategory: "AI edit", aspect: "9:16",
      videoUrl: "/assets/creative/video-editing/f02.mp4", thumbnail: "/assets/creative/video-editing/f02.jpg", previewUrl: "/assets/creative/video-editing/f02-preview.mp4",
      software: [], featured: true, inSection: false, description: "Fire titles, sunsets and horses, built with AI and edited to the beat. Turn your phone sideways for this one." }
  ],

  /* CHALO CHALEIN reels (shown in the Chalo Chalein section).
     tags[0] is the label: "The big trips", "Around your city" or "Secret spots".
     Add an instagramUrl to show a "Watch on Instagram" link in the player. */
  chaloReels: [
    { id: "cc-01", tags: ["The big trips"], title: "Triund, the 3-day plan", category: "Chalo Chalein", subcategory: "The big trips", aspect: "9:16",
      videoUrl: "/assets/creative/chalo/c01.mp4", thumbnail: "/assets/creative/chalo/c01.jpg", previewUrl: "/assets/creative/chalo/c01-preview.mp4", instagramUrl: "", description: "The exact itinerary, from getting there to the trek down." },
    { id: "cc-02", tags: ["Around your city"], title: "Akura’s Coffee Shop", category: "Chalo Chalein", subcategory: "Around your city", aspect: "9:16",
      videoUrl: "/assets/creative/chalo/c02.mp4", thumbnail: "/assets/creative/chalo/c02.jpg", previewUrl: "/assets/creative/chalo/c02-preview.mp4", instagramUrl: "", description: "A café that’s more than just coffee, at M3M Urbana." },
    { id: "cc-03", tags: ["Around your city"], title: "The Belgian Fries Co", category: "Chalo Chalein", subcategory: "Around your city", aspect: "9:16",
      videoUrl: "/assets/creative/chalo/c03.mp4", thumbnail: "/assets/creative/chalo/c03.jpg", previewUrl: "/assets/creative/chalo/c03-preview.mp4", instagramUrl: "", description: "Accidentally found the best fries spot in Delhi." },
    { id: "cc-04", tags: ["Secret spots"], title: "A Korean café in Bir", category: "Chalo Chalein", subcategory: "Secret spots", aspect: "9:16",
      videoUrl: "/assets/creative/chalo/c04.mp4", thumbnail: "/assets/creative/chalo/c04.jpg", previewUrl: "/assets/creative/chalo/c04-preview.mp4", instagramUrl: "", description: "Stumbled on it while exploring Bir. One of the best finds of the trip." },
    { id: "cc-05", tags: ["Around your city"], title: "Ate Café", category: "Chalo Chalein", subcategory: "Around your city", aspect: "9:16",
      videoUrl: "/assets/creative/chalo/c05.mp4", thumbnail: "/assets/creative/chalo/c05.jpg", previewUrl: "/assets/creative/chalo/c05-preview.mp4", instagramUrl: "", description: "A new Delhi spot for good coffee and even better chit-chat." },
    { id: "cc-06", tags: ["Food at home"], title: "₹150 ka pasta, ₹600 ka bana liya", category: "Chalo Chalein", subcategory: "Food at home", aspect: "16:9",
      videoUrl: "/assets/creative/chalo/c06.mp4", thumbnail: "/assets/creative/chalo/c06.jpg", previewUrl: "/assets/creative/chalo/c06-preview.mp4", instagramUrl: "", description: "Tried making café pasta at home. It cost four times as much." }
  ],

  /* PHOTOGRAPHY: image = full size for the viewer, thumbnail = the smaller grid copy.
     Titles are editable; filters with no photos stay hidden. */
  photography: [
    { id: "ph01", title: "The Place Where I Belong", category: "Photography", subcategory: "Travel Photography", image: "/assets/creative/photography/ph01.jpg", thumbnail: "/assets/creative/photography/ph01-thumb.jpg", width: 1440, height: 1800, featured: true, description: "" },
    { id: "ph02", title: "Brick and bell tower", category: "Photography", subcategory: "Street Photography", image: "/assets/creative/photography/ph02.jpg", thumbnail: "/assets/creative/photography/ph02-thumb.jpg", width: 976, height: 1440, featured: false, description: "" },
    { id: "ph03", title: "Shoreline at golden hour", category: "Photography", subcategory: "Travel Photography", image: "/assets/creative/photography/ph03.jpg", thumbnail: "/assets/creative/photography/ph03-thumb.jpg", width: 1440, height: 1920, featured: false, description: "" },
    { id: "ph04", title: "तू इक तोहफ़ा है खुदा का", category: "Photography", subcategory: "Travel Photography", image: "/assets/creative/photography/ph04.jpg", thumbnail: "/assets/creative/photography/ph04-thumb.jpg", width: 1440, height: 1440, featured: false, description: "" },
    { id: "ph05", title: "तेरी नज़रों का दिल पे हुआ है असर", category: "Photography", subcategory: "Travel Photography", image: "/assets/creative/photography/ph05.jpg", thumbnail: "/assets/creative/photography/ph05-thumb.jpg", width: 1440, height: 1440, featured: false, description: "" },
    { id: "ph06", title: "Symmetry in the garden", category: "Photography", subcategory: "Street Photography", image: "/assets/creative/photography/ph06.jpg", thumbnail: "/assets/creative/photography/ph06-thumb.jpg", width: 1080, height: 1440, featured: false, description: "" },
    { id: "ph07", title: "Road through the pines", category: "Photography", subcategory: "Travel Photography", image: "/assets/creative/photography/ph07.jpg", thumbnail: "/assets/creative/photography/ph07-thumb.jpg", width: 894, height: 1440, featured: false, description: "" },
    { id: "ph08", title: "Where the stream runs", category: "Photography", subcategory: "Travel Photography", image: "/assets/creative/photography/ph08.jpg", thumbnail: "/assets/creative/photography/ph08-thumb.jpg", width: 1440, height: 1487, featured: false, description: "" },
    { id: "ph09", title: "The forest in its eye", category: "Photography", subcategory: "Creative Photography", image: "/assets/creative/photography/ph09.jpg", thumbnail: "/assets/creative/photography/ph09-thumb.jpg", width: 1402, height: 1867, featured: false, description: "" },
    { id: "ph10", title: "Watchful", category: "Photography", subcategory: "Creative Photography", image: "/assets/creative/photography/ph10.jpg", thumbnail: "/assets/creative/photography/ph10-thumb.jpg", width: 1086, height: 1446, featured: false, description: "" },
    { id: "ph11", title: "Spotted at golden hour", category: "Photography", subcategory: "Creative Photography", image: "/assets/creative/photography/ph11.jpg", thumbnail: "/assets/creative/photography/ph11-thumb.jpg", width: 941, height: 1672, featured: false, description: "" }
  ],

  videography: [
    { id: "vg-1", title: "Golden hour shoot", category: "Videography", subcategory: "Cinematic Shoots", aspect: "16:9",
      thumbnail: "", videoUrl: "", previewUrl: "", software: [], featured: false, placeholder: true,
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

  // The Kit: the tools on the film strip. group is one of Editing, Motion, Colour, Photo, AI.
  tools: [
    { name: "Premiere Pro", mono: "Pr", group: "Editing", use: "Editing and storytelling" },
    { name: "After Effects", mono: "Ae", group: "Motion", use: "Motion graphics and titles" },
    { name: "DaVinci Resolve", mono: "Dv", group: "Colour", use: "Colour grading" },
    { name: "CapCut", mono: "Cc", group: "Editing", use: "Quick edits for reels" },
    { name: "Lightroom", mono: "Lr", group: "Photo", use: "Photo editing" },
    { name: "Picsart", mono: "Pa", group: "Photo", use: "Photo design" },
    { name: "Claude", mono: "Cl", group: "AI", use: "Ideas and scripts" },
    { name: "Gemini", mono: "Gm", group: "AI", use: "AI assistant" },
    { name: "Higgsfield", mono: "Hf", group: "AI", use: "AI video" }
  ]
};
