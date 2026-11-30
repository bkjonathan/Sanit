/**
 * Theme stylesheets, loaded as modules (not CSS @import) so every bundler
 * path keeps them: a plain @import placed after Tailwind's output is invalid
 * CSS and was dropped by the dev pipeline. Import this next to globals.css.
 */
import "./paper.css";
import "./night.css";
import "./blueprint.css";
import "./terminal.css";
import "./contrast.css";
