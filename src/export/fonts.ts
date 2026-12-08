import normal from "@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2?inline";
import italic from "@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2?inline";
import geist from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?inline";
import mono from "@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?inline";
import l1 from "@fontsource-variable/fraunces/LICENSE?raw";
import l2 from "@fontsource-variable/geist/LICENSE?raw";
import l3 from "@fontsource-variable/geist-mono/LICENSE?raw";
function font(name: string, url: string, style = "normal") {
  return (
    "@font-face{font-family:'" +
    name +
    " Variable';src:url(" +
    url +
    ") format('woff2');font-weight:100 900;font-style:" +
    style +
    "}"
  );
}
export function fontCss(portfolio: boolean) {
  return (
    "/*" +
    [l1, l2, l3].join("\n") +
    "*/" +
    font("Fraunces", normal) +
    (portfolio ? font("Fraunces", italic, "italic") : "") +
    font("Geist", geist) +
    font("Geist Mono", mono)
  );
}
