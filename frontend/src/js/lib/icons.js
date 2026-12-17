// Only the Lucide icons the site uses (keeps the bundle small).
// Use in HTML:  <i x-icon="leaf" class="size-5"></i>   or dynamic:  <i x-icon="item.icon"></i>
import {
  createElement,
  Activity, Aperture, ArrowLeft, ArrowRight, ArrowUp, Award, Ban, Bell, BookOpen, Bot, Brain, Camera,
  ChartColumn, Check, ChevronDown, ChevronRight, CircleAlert, CircleCheck, CircleHelp, CircleX, Clipboard,
  Coins, Copy, CornerDownLeft, Cpu, CupSoda, Cylinder, Eye, EyeOff, FileImage, Flame, Focus, Gauge, Globe,
  GraduationCap, Hand, HandHeart, History, House, ImagePlus, Images, Info, KeyRound, Languages, Layers,
  LayoutDashboard, Leaf, Lightbulb, Link, ListChecks, LoaderCircle, Lock, LogOut, Mail, MapPin, Menu,
  MessageCircle, Microscope, Package, Plug, Recycle, RotateCcw, ScanLine, ScanSearch, Search, Send, Server,
  Settings, ShieldCheck, Smartphone, Sparkles, Sun, SwitchCamera, Target, Timer, Trash2, TriangleAlert,
  Upload, User, UserPlus, Users, Wine, X, Zap,
} from "lucide";

const ICONS = {
  Activity, Aperture, ArrowLeft, ArrowRight, ArrowUp, Award, Ban, Bell, BookOpen, Bot, Brain, Camera,
  ChartColumn, Check, ChevronDown, ChevronRight, CircleAlert, CircleCheck, CircleHelp, CircleX, Clipboard,
  Coins, Copy, CornerDownLeft, Cpu, CupSoda, Cylinder, Eye, EyeOff, FileImage, Flame, Focus, Gauge, Globe,
  GraduationCap, Hand, HandHeart, History, House, ImagePlus, Images, Info, KeyRound, Languages, Layers,
  LayoutDashboard, Leaf, Lightbulb, Link, ListChecks, LoaderCircle, Lock, LogOut, Mail, MapPin, Menu,
  MessageCircle, Microscope, Package, Plug, Recycle, RotateCcw, ScanLine, ScanSearch, Search, Send, Server,
  Settings, ShieldCheck, Smartphone, Sparkles, Sun, SwitchCamera, Target, Timer, Trash2, TriangleAlert,
  Upload, User, UserPlus, Users, Wine, X, Zap,
};

const toPascal = (name) => name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());

export const hasIcon = (name) => typeof name === "string" && !!ICONS[toPascal(name)];

export function iconSvg(name) {
  const node = ICONS[toPascal(name || "")];
  if (!node) {
    if (name) console.warn(`[icons] "${name}" is not registered in src/js/lib/icons.js`);
    return null;
  }
  const svg = createElement(node);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  return svg;
}

/** Alpine directive: x-icon="leaf" (literal) or x-icon="someVariable" (expression). */
export function iconDirective(Alpine) {
  Alpine.directive("icon", (el, { expression }, { effect, evaluateLater }) => {
    const render = (name) => {
      const svg = iconSvg(name);
      el.replaceChildren(...(svg ? [svg] : []));
    };
    if (/^[a-z0-9-]+$/.test(expression) && hasIcon(expression)) return render(expression);
    const get = evaluateLater(expression);
    effect(() => get(render));
  });
}
