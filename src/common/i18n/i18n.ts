import i18next from "i18next";
import { en } from "./lang/en";
import { ja } from "./lang/ja";
import { zh } from "./lang/zh";
import { th } from "./lang/th";

i18next.init({
  lng: kintone.getLoginUser().language,
  fallbackLng: "en",
  resources: {
    ja: { translation: ja },
    en: { translation: en },
    zh: { translation: zh },
    th: { translation: th }
  }
});

export default i18next;
