import type { Config } from "vike/types";
import vikeVue from "vike-vue/config";

const config: Config = {
  title: "Bookr",
  description: "Your personal book library",
  extends: [vikeVue],
  ssr: false,
  prerender: true,
};

export default config;
