import type { InstagramFeed } from './instagram';

/**
 * Local copies of each section account (public/images/sections/{key}, 23 Oct 2026), shown when
 * Instagram refuses the live request. Regenerate by re-reading each /embed/ page.
 */
export const SECTION_SNAPSHOTS: Record<string, InstagramFeed> = {
  women: {
    profile: { username: 'wydadacwomen', fullName: 'Wydad Football Women', followers: 91667, posts: 1312, avatar: '/images/sections/women/profile.jpg' },
    posts: [
      { shortcode: 'De2Ea-pCNvB', kind: 'carousel', caption: 'ALL EYES ON AS FAR', image: '/images/sections/women/De2Ea-pCNvB.jpg', width: 863, height: 1080, url: 'https://www.instagram.com/p/De2Ea-pCNvB/' },
      { shortcode: 'DezljIhCCnN', kind: 'carousel', caption: 'The Focus Is on Saturday 🔥⚔️', image: '/images/sections/women/DezljIhCCnN.jpg', width: 864, height: 1080, url: 'https://www.instagram.com/p/DezljIhCCnN/' },
      { shortcode: 'DezhsmmiJbl', kind: 'carousel', caption: 'Goalkeepers’ Work🧤', image: '/images/sections/women/DezhsmmiJbl.jpg', width: 864, height: 1080, url: 'https://www.instagram.com/p/DezhsmmiJbl/' },
      { shortcode: 'Dew_0rGiKPo', kind: 'carousel', caption: 'THE WORK NEVER STOPS. 🔴⚪', image: '/images/sections/women/Dew_0rGiKPo.jpg', width: 810, height: 1080, url: 'https://www.instagram.com/p/Dew_0rGiKPo/' },
      { shortcode: 'DeufCBMiGOE', kind: 'carousel', caption: 'Focused on What’s Next. 🔥', image: '/images/sections/women/DeufCBMiGOE.jpg', width: 865, height: 1080, url: 'https://www.instagram.com/p/DeufCBMiGOE/' },
      { shortcode: 'DerRYo-iKzR', kind: 'carousel', caption: 'Beyond the result, we keep moving forward. 🔴⚪', image: '/images/sections/women/DerRYo-iKzR.jpg', width: 864, height: 1080, url: 'https://www.instagram.com/p/DerRYo-iKzR/' },
    ],
  },
  academy: {
    profile: { username: 'wydadacschool', fullName: 'Wydad Football School', followers: 28586, posts: 139, avatar: '/images/sections/academy/profile.jpg' },
    posts: [
      { shortcode: 'DduOXjNMT7J', kind: 'video', caption: 'THIS IS WYDAD. 🔴', image: '/images/sections/academy/DduOXjNMT7J.jpg', width: 608, height: 1080, url: 'https://www.instagram.com/p/DduOXjNMT7J/' },
      { shortcode: 'Dc_XJqnDm8D', kind: 'image', caption: '🔴⚪️ Depuis toujours, le Wydad n’a pas seulement formé des joueurs. Il a formé une identité, une fierté, une école. Nos plus grandes légende', image: '/images/sections/academy/Dc_XJqnDm8D.jpg', width: 1080, height: 1080, url: 'https://www.instagram.com/p/Dc_XJqnDm8D/' },
      { shortcode: 'DbAnzQzPps6', kind: 'video', caption: 'Une première édition gravée dans les mémoires. ❤️🤍', image: '/images/sections/academy/DbAnzQzPps6.jpg', width: 608, height: 1080, url: 'https://www.instagram.com/p/DbAnzQzPps6/' },
      { shortcode: 'Da7yvrtB8ee', kind: 'video', caption: 'Un après-midi 100% fun au Wydad Summer Camp ! ☁️🥞❤️🤍', image: '/images/sections/academy/Da7yvrtB8ee.jpg', width: 608, height: 1080, url: 'https://www.instagram.com/p/Da7yvrtB8ee/' },
      { shortcode: 'Da53OQsDch8', kind: 'carousel', caption: 'Place à la créativité et à la réflexion ! Entre jeux de société, atelier robotique et moments de détente, nos petits campeurs ont appris tou', image: '/images/sections/academy/Da53OQsDch8.jpg', width: 904, height: 739, url: 'https://www.instagram.com/p/Da53OQsDch8/' },
      { shortcode: 'Da2iDN1s47G', kind: 'video', caption: 'Des jeux, des rires et des étoiles plein les yeux… Voilà l’esprit du Wydad Summer Camp. 🤍 Merci à @uniq.maroc pour cette magnifique journée', image: '/images/sections/academy/Da2iDN1s47G.jpg', width: 608, height: 1080, url: 'https://www.instagram.com/p/Da2iDN1s47G/' },
    ],
  },
  basketball: {
    profile: { username: 'wacbasketball', fullName: 'Wydad Athletic Club - Basketball 🏀🇲🇦', followers: 54013, posts: 428, avatar: '/images/sections/basketball/profile.jpg' },
    posts: [
      { shortcode: 'DezsVSZEanG', kind: 'carousel', caption: 'JOURNÉE 3 | الجولة الثالثة', image: '/images/sections/basketball/DezsVSZEanG.jpg', width: 864, height: 1080, url: 'https://www.instagram.com/p/DezsVSZEanG/' },
      { shortcode: 'Dep1utPIiJo', kind: 'image', caption: 'VICTOIRE À L’EXTÉRIEUR !', image: '/images/sections/basketball/Dep1utPIiJo.jpg', width: 1080, height: 1080, url: 'https://www.instagram.com/p/Dep1utPIiJo/' },
      { shortcode: 'Dee8jhVRSYE', kind: 'image', caption: 'TON HISTOIRE EN ROUGE ET BLANC COMMENCE ICI !', image: '/images/sections/basketball/Dee8jhVRSYE.jpg', width: 810, height: 1080, url: 'https://www.instagram.com/p/Dee8jhVRSYE/' },
      { shortcode: 'DeW_Tegsgve', kind: 'image', caption: 'First game. First win. More to come. 🔥', image: '/images/sections/basketball/DeW_Tegsgve.jpg', width: 1080, height: 1080, url: 'https://www.instagram.com/p/DeW_Tegsgve/' },
      { shortcode: 'DeWz3RnMxv6', kind: 'image', caption: 'Résultat de la mi-temps', image: '/images/sections/basketball/DeWz3RnMxv6.jpg', width: 1080, height: 1080, url: 'https://www.instagram.com/p/DeWz3RnMxv6/' },
      { shortcode: 'DdSIBnWMCtu', kind: 'image', caption: '', image: '/images/sections/basketball/DdSIBnWMCtu.jpg', width: 736, height: 976, url: 'https://www.instagram.com/p/DdSIBnWMCtu/' },
    ],
  },
};
