import "@fontsource/anton/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/luckiest-guy/400.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import { continueRender, delayRender } from "remotion";

const handle = delayRender("Chargement des polices");
Promise.all([
  document.fonts.load("400 100px Anton"),
  document.fonts.load("600 40px Inter"),
  document.fonts.load("800 40px Inter"),
  document.fonts.load("400 100px 'Luckiest Guy'"),
  document.fonts.load("700 40px Fredoka"),
  document.fonts.load("600 40px Fredoka"),
  document.fonts.load("900 40px Montserrat"),
  document.fonts.load("800 40px Montserrat"),
])
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));
