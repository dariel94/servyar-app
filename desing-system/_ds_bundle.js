/* @ds-bundle: {"format":3,"namespace":"ServyarSADesignSystem_00149d","components":[{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"Fab","sourcePath":"components/core/Fab.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"Avatar","sourcePath":"components/data-display/Avatar.jsx"},{"name":"Badge","sourcePath":"components/data-display/Badge.jsx"},{"name":"InfoSection","sourcePath":"components/data-display/InfoSection.jsx"},{"name":"ListRow","sourcePath":"components/data-display/ListRow.jsx"},{"name":"StatTile","sourcePath":"components/data-display/StatTile.jsx"},{"name":"EmptyState","sourcePath":"components/feedback/EmptyState.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"SearchInput","sourcePath":"components/forms/SearchInput.jsx"},{"name":"FilterChip","sourcePath":"components/navigation/FilterChip.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"}],"sourceHashes":{"components/core/Button.jsx":"0129639ace32","components/core/Fab.jsx":"b0f0fd049569","components/core/IconButton.jsx":"b5564c613da3","components/data-display/Avatar.jsx":"6a82b4dd5c1e","components/data-display/Badge.jsx":"2828a9152cdc","components/data-display/InfoSection.jsx":"11d8c5e4e3ea","components/data-display/ListRow.jsx":"22e3c0bdb6b8","components/data-display/StatTile.jsx":"a1db6a43c565","components/feedback/EmptyState.jsx":"1e14f99fd3bd","components/forms/Input.jsx":"b28f3d05a8ae","components/forms/SearchInput.jsx":"6f08fb0383af","components/navigation/FilterChip.jsx":"fcfea8a686d9","components/navigation/Tabs.jsx":"223459007a54","ui_kits/servyar-app/lib.jsx":"1bdbf2cb6506","ui_kits/servyar-app/screens.jsx":"3d40b12e33b4"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.ServyarSADesignSystem_00149d = window.ServyarSADesignSystem_00149d || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Servyar primary action button. Teal solid CTA by default; also
 * secondary (neutral fill), ghost (text-only) and danger variants.
 * Mirrors the app's login "Ingresar" button and form submits.
 */
function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  icon = null,
  iconRight = null,
  type = 'button',
  onClick,
  children,
  style,
  ...rest
}) {
  const sizes = {
    sm: {
      padding: '8px 12px',
      fontSize: 'var(--text-xs)',
      radius: 'var(--radius-sm)',
      gap: '6px'
    },
    md: {
      padding: '12px 16px',
      fontSize: 'var(--text-sm)',
      radius: 'var(--radius-lg)',
      gap: '8px'
    },
    lg: {
      padding: '14px 18px',
      fontSize: 'var(--text-base)',
      radius: 'var(--radius-lg)',
      gap: '8px'
    }
  }[size];
  const variants = {
    primary: {
      background: 'var(--accent)',
      color: 'var(--text-on-accent)',
      border: '1px solid transparent'
    },
    secondary: {
      background: 'var(--stone-100)',
      color: 'var(--slate-600)',
      border: '1px solid transparent'
    },
    ghost: {
      background: 'transparent',
      color: 'var(--accent)',
      border: '1px solid transparent'
    },
    outline: {
      background: 'var(--white)',
      color: 'var(--slate-700)',
      border: '1px solid var(--border)'
    },
    danger: {
      background: 'var(--red-600)',
      color: 'var(--white)',
      border: '1px solid transparent'
    }
  }[variant];
  const isDisabled = disabled || loading;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    onClick: onClick,
    disabled: isDisabled,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: sizes.gap,
      width: fullWidth ? '100%' : 'auto',
      padding: sizes.padding,
      fontFamily: 'var(--font-sans)',
      fontSize: sizes.fontSize,
      fontWeight: 'var(--fw-semibold)',
      lineHeight: 1,
      letterSpacing: 0,
      borderRadius: sizes.radius,
      cursor: isDisabled ? 'not-allowed' : 'pointer',
      opacity: isDisabled ? 0.6 : 1,
      transition: 'background var(--dur-base) var(--ease-standard), opacity var(--dur-base)',
      WebkitTapHighlightColor: 'transparent',
      ...variants,
      ...style
    }
  }, rest), loading && /*#__PURE__*/React.createElement(Spinner, null), !loading && icon, children, !loading && iconRight);
}
function Spinner() {
  return /*#__PURE__*/React.createElement("svg", {
    width: "15",
    height: "15",
    viewBox: "0 0 24 24",
    fill: "none",
    style: {
      animation: 'svy-spin 0.7s linear infinite'
    },
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "9",
    stroke: "currentColor",
    strokeOpacity: "0.25",
    strokeWidth: "3"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M21 12a9 9 0 0 0-9-9",
    stroke: "currentColor",
    strokeWidth: "3",
    strokeLinecap: "round"
  }), /*#__PURE__*/React.createElement("style", null, `@keyframes svy-spin{to{transform:rotate(360deg)}}`));
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/Fab.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Floating action button — the teal circular "+" pinned bottom-right
 * on every list screen (Personal, Servicios, Clientes…).
 * Render inside a position:relative frame, or fixed in a real app.
 */
function Fab({
  icon,
  ariaLabel = 'Agregar',
  onClick,
  position = 'absolute',
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-label": ariaLabel,
    onClick: onClick,
    style: {
      position,
      bottom: 'calc(var(--bottomnav-h) + 20px)',
      right: 'var(--space-4)',
      width: 'var(--fab-size)',
      height: 'var(--fab-size)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 'var(--radius-full)',
      border: 'none',
      background: 'var(--accent)',
      color: 'var(--text-on-accent)',
      boxShadow: 'var(--shadow-fab)',
      cursor: 'pointer',
      transition: 'background var(--dur-base)',
      WebkitTapHighlightColor: 'transparent',
      ...style
    }
  }, rest), icon || /*#__PURE__*/React.createElement(PlusGlyph, null));
}
function PlusGlyph() {
  return /*#__PURE__*/React.createElement("svg", {
    width: "24",
    height: "24",
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 5v14M5 12h14",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round"
  }));
}
Object.assign(__ds_scope, { Fab });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Fab.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Square icon-only button used in app chrome and detail headers
 * (back arrow, edit pencil, logout). Subtle by default; `accent`
 * tints it teal, `chrome` is for the dark slate-900 header.
 */
function IconButton({
  icon,
  tone = 'subtle',
  size = 36,
  ariaLabel,
  onClick,
  disabled = false,
  style,
  ...rest
}) {
  const tones = {
    subtle: {
      color: 'var(--slate-400)',
      background: 'transparent'
    },
    accent: {
      color: 'var(--accent)',
      background: 'transparent'
    },
    chrome: {
      color: 'var(--slate-400)',
      background: 'transparent'
    },
    filled: {
      color: 'var(--slate-600)',
      background: 'var(--stone-100)'
    }
  }[tone];
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-label": ariaLabel,
    onClick: onClick,
    disabled: disabled,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: 'var(--radius-md)',
      border: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : 1,
      transition: 'background var(--dur-base), color var(--dur-base)',
      WebkitTapHighlightColor: 'transparent',
      ...tones,
      ...style
    }
  }, rest), icon);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/data-display/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Avatar — circular initials chip used for empleados (teal tint) and
 * clientes / generic entities (slate tint). Falls back to initials
 * when no `src` photo is provided.
 */
function Avatar({
  src = null,
  initials = '',
  icon = null,
  tone = 'teal',
  size = 44,
  ring = true,
  style,
  ...rest
}) {
  const tones = {
    teal: {
      background: 'var(--teal-50)',
      color: 'var(--teal-700)',
      ring: 'var(--teal-100)'
    },
    slate: {
      background: 'var(--slate-100)',
      color: 'var(--slate-500)',
      ring: 'var(--slate-200)'
    }
  }[tone];
  const fontSize = size <= 28 ? 'var(--text-2xs)' : size >= 64 ? 'var(--text-xl)' : 'var(--text-sm)';
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: 'var(--radius-full)',
      overflow: 'hidden',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: tones.background,
      color: tones.color,
      fontFamily: 'var(--font-sans)',
      fontSize,
      fontWeight: 'var(--fw-semibold)',
      boxShadow: ring ? `inset 0 0 0 1px ${tones.ring}` : 'none',
      ...style
    }
  }, rest), src ? /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : icon || initials);
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/data-display/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Status badge — the small rounded-full pill that marks state across
 * Servyar: empleado activo/suspendido/inactivo, máquina operativa,
 * pedido aprobado/rechazado, etc. Soft tinted fill + matching border.
 */
function Badge({
  children,
  tone = 'neutral',
  size = 'md',
  icon = null,
  style,
  ...rest
}) {
  const tones = {
    ok: {
      background: 'var(--ok-bg)',
      color: 'var(--ok-fg)',
      border: 'var(--ok-bd)'
    },
    warn: {
      background: 'var(--warn-bg)',
      color: 'var(--warn-fg)',
      border: 'var(--warn-bd)'
    },
    off: {
      background: 'var(--off-bg)',
      color: 'var(--off-fg)',
      border: 'var(--off-bd)'
    },
    crit: {
      background: 'var(--crit-bg)',
      color: 'var(--crit-fg)',
      border: 'var(--crit-bd)'
    },
    info: {
      background: 'var(--info-bg)',
      color: 'var(--info-fg)',
      border: 'var(--info-bd)'
    },
    accent: {
      background: 'var(--accent-soft-bg)',
      color: 'var(--accent-soft-fg)',
      border: 'var(--accent-soft-bd)'
    },
    neutral: {
      background: 'var(--white)',
      color: 'var(--slate-500)',
      border: 'var(--border)'
    }
  }[tone];
  const sizes = {
    sm: {
      padding: '1px 7px',
      fontSize: 'var(--text-2xs)'
    },
    md: {
      padding: '2px 9px',
      fontSize: 'var(--text-xs)'
    }
  }[size];
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: sizes.padding,
      fontFamily: 'var(--font-sans)',
      fontSize: sizes.fontSize,
      fontWeight: 'var(--fw-medium)',
      lineHeight: 1.4,
      whiteSpace: 'nowrap',
      borderRadius: 'var(--radius-full)',
      background: tones.background,
      color: tones.color,
      border: `1px solid ${tones.border}`,
      ...style
    }
  }, rest), icon, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/data-display/InfoSection.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * InfoSection — the labelled key/value block from detail screens
 * (Legajo "Identificación", "Situación laboral"…). An uppercase
 * section label above a white rounded card of divided rows.
 */
function InfoSection({
  title,
  rows = [],
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: style
  }, rest), title && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '0 0 8px',
      padding: '0 2px',
      fontSize: 'var(--role-section-label-size)',
      fontWeight: 'var(--role-section-label-weight)',
      letterSpacing: 'var(--role-section-label-ls)',
      textTransform: 'uppercase',
      color: 'var(--text-muted)'
    }
  }, title), /*#__PURE__*/React.createElement("dl", {
    style: {
      margin: 0,
      background: 'var(--surface)',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-hairline)',
      overflow: 'hidden'
    }
  }, rows.map(([label, value], i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      padding: '10px 12px',
      borderTop: i === 0 ? 'none' : '1px solid var(--border-hairline)'
    }
  }, /*#__PURE__*/React.createElement("dt", {
    style: {
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)',
      marginBottom: 2
    }
  }, label), /*#__PURE__*/React.createElement("dd", {
    style: {
      margin: 0,
      fontSize: 'var(--text-sm)',
      fontWeight: 'var(--fw-medium)',
      color: 'var(--text-primary)',
      lineHeight: 'var(--lh-snug)',
      wordBreak: 'break-word'
    }
  }, value || '—')))));
}
Object.assign(__ds_scope, { InfoSection });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/InfoSection.jsx", error: String((e && e.message) || e) }); }

// components/data-display/ListRow.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * ListRow — the canonical Servyar list item: leading avatar/icon,
 * a title + up to two muted meta lines, an optional trailing badge,
 * and a chevron. Used in Personal, Clientes, Máquinas, Servicios…
 * Renders as a button-like row with an active (pressed) tint.
 */
function ListRow({
  leading = null,
  title,
  subtitle = null,
  meta = null,
  trailing = null,
  showChevron = true,
  onClick,
  as = 'div',
  href,
  style,
  ...rest
}) {
  const Tag = href ? 'a' : as;
  return /*#__PURE__*/React.createElement(Tag, _extends({
    href: href,
    onClick: onClick,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      padding: '16px var(--space-4)',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border-hairline)',
      textDecoration: 'none',
      color: 'inherit',
      cursor: onClick || href ? 'pointer' : 'default',
      WebkitTapHighlightColor: 'transparent',
      ...style
    }
  }, rest), leading, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--text-15)',
      fontWeight: 'var(--fw-semibold)',
      color: 'var(--text-primary)',
      lineHeight: 'var(--lh-snug)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, title), subtitle && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '2px 0 0',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-secondary)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, subtitle), meta && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '2px 0 0',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)',
      fontWeight: 'var(--fw-medium)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, meta)), trailing, showChevron && /*#__PURE__*/React.createElement("svg", {
    width: "15",
    height: "15",
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": "true",
    style: {
      color: 'var(--text-faint)',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M9 6l6 6-6 6",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })));
}
Object.assign(__ds_scope, { ListRow });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/ListRow.jsx", error: String((e && e.message) || e) }); }

// components/data-display/StatTile.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * StatTile — a dashboard module tile from the home grid: a tinted
 * rounded icon square, a big count, a faint sublabel and a module
 * name. Laid out 3-up on the home screen.
 */
function StatTile({
  icon,
  iconBg = 'var(--accent)',
  count,
  sublabel,
  label,
  onClick,
  href,
  style,
  ...rest
}) {
  const Tag = href ? 'a' : 'div';
  return /*#__PURE__*/React.createElement(Tag, _extends({
    href: href,
    onClick: onClick,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      padding: '12px',
      background: 'var(--surface)',
      border: '1px solid var(--border-hairline)',
      borderRadius: 'var(--radius-lg)',
      textDecoration: 'none',
      cursor: onClick || href ? 'pointer' : 'default',
      WebkitTapHighlightColor: 'transparent',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 'var(--radius-md)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: iconBg,
      color: 'var(--white)'
    }
  }, icon), /*#__PURE__*/React.createElement("div", null, count != null && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--text-xl)',
      fontWeight: 'var(--fw-bold)',
      color: 'var(--text-primary)',
      lineHeight: 1
    }
  }, count), sublabel && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '4px 0 0',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)',
      lineHeight: 'var(--lh-tight)'
    }
  }, sublabel), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '6px 0 0',
      fontSize: 'var(--text-xs)',
      fontWeight: 'var(--fw-semibold)',
      color: 'var(--slate-600)'
    }
  }, label)));
}
Object.assign(__ds_scope, { StatTile });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data-display/StatTile.jsx", error: String((e && e.message) || e) }); }

// components/feedback/EmptyState.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * EmptyState — the centered "nothing here yet" block for empty lists:
 * a large thin-stroke lucide-style glyph in faint slate, a muted
 * message, and an optional action link/button.
 */
function EmptyState({
  icon,
  message,
  action = null,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '12px',
      padding: '80px 24px',
      textAlign: 'center',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)',
      display: 'inline-flex'
    }
  }, icon), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, message), action);
}
Object.assign(__ds_scope, { EmptyState });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/EmptyState.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Input — Servyar text field. A small muted label above a rounded
 * 16px-text input that focuses to a teal border + ring. Matches the
 * login and form-page fields. Supports an optional trailing adornment
 * (e.g. password eye toggle).
 */
function Input({
  label = null,
  type = 'text',
  trailing = null,
  error = null,
  id,
  style,
  ...rest
}) {
  const fieldId = id || (label ? `f-${String(label).replace(/\s+/g, '-').toLowerCase()}` : undefined);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column'
    }
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: fieldId,
    style: {
      fontSize: 'var(--text-xs)',
      fontWeight: 'var(--fw-medium)',
      color: 'var(--text-secondary)',
      marginBottom: 6
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("input", _extends({
    id: fieldId,
    type: type,
    style: {
      width: '100%',
      padding: '10px 12px',
      paddingRight: trailing ? 38 : 12,
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-base)',
      color: 'var(--text-primary)',
      background: 'var(--white)',
      border: `1px solid ${error ? 'var(--red-200)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-lg)',
      outline: 'none',
      transition: 'border-color var(--dur-base), box-shadow var(--dur-base)',
      ...style
    },
    onFocus: e => {
      e.target.style.borderColor = 'var(--accent-ring)';
      e.target.style.boxShadow = '0 0 0 1px var(--accent-ring)';
    },
    onBlur: e => {
      e.target.style.borderColor = error ? 'var(--red-200)' : 'var(--border)';
      e.target.style.boxShadow = 'none';
    }
  }, rest)), trailing && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: 12,
      display: 'inline-flex',
      color: 'var(--text-muted)'
    }
  }, trailing)), error && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '6px 0 0',
      fontSize: 'var(--text-xs)',
      color: 'var(--red-600)'
    }
  }, error));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/SearchInput.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * SearchInput — the rounded search field that sits sticky at the top
 * of list screens, with a leading magnifier glyph and teal focus.
 */
function SearchInput({
  placeholder = 'Buscar…',
  value,
  onChange,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      ...style
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "15",
    height: "15",
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": "true",
    style: {
      position: 'absolute',
      left: 14,
      top: '50%',
      transform: 'translateY(-50%)',
      color: 'var(--text-muted)',
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "11",
    r: "7",
    stroke: "currentColor",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M20 20l-3.5-3.5",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round"
  })), /*#__PURE__*/React.createElement("input", _extends({
    type: "search",
    value: value,
    onChange: onChange,
    placeholder: placeholder,
    style: {
      width: '100%',
      padding: '10px 16px 10px 36px',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-base)',
      color: 'var(--text-primary)',
      background: 'var(--white)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      outline: 'none',
      transition: 'border-color var(--dur-base), box-shadow var(--dur-base)'
    },
    onFocus: e => {
      e.target.style.borderColor = 'var(--accent-ring)';
      e.target.style.boxShadow = '0 0 0 1px var(--accent-ring)';
    },
    onBlur: e => {
      e.target.style.borderColor = 'var(--border)';
      e.target.style.boxShadow = 'none';
    }
  }, rest)));
}
Object.assign(__ds_scope, { SearchInput });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/SearchInput.jsx", error: String((e && e.message) || e) }); }

// components/navigation/FilterChip.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * FilterChip — the rounded-full filter pill row above lists
 * ("Todos / Activos / Suspendidos"), each with a count bubble.
 * Active chip is solid slate-800; inactive is white outlined.
 */
function FilterChip({
  label,
  count = null,
  active = false,
  onClick,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    onClick: onClick,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '6px 12px',
      flexShrink: 0,
      whiteSpace: 'nowrap',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      fontWeight: 'var(--fw-medium)',
      borderRadius: 'var(--radius-full)',
      cursor: 'pointer',
      transition: 'background var(--dur-base), color var(--dur-base), border-color var(--dur-base)',
      WebkitTapHighlightColor: 'transparent',
      background: active ? 'var(--slate-800)' : 'var(--white)',
      color: active ? 'var(--white)' : 'var(--text-secondary)',
      border: `1px solid ${active ? 'var(--slate-800)' : 'var(--border)'}`,
      boxShadow: active ? 'var(--shadow-xs)' : 'none',
      ...style
    }
  }, rest), label, count != null && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-xs)',
      fontWeight: 'var(--fw-semibold)',
      lineHeight: 1,
      padding: '2px 6px',
      borderRadius: 'var(--radius-full)',
      background: active ? 'rgba(255,255,255,0.15)' : 'var(--stone-100)',
      color: active ? 'var(--white)' : 'var(--text-muted)'
    }
  }, count));
}
Object.assign(__ds_scope, { FilterChip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/FilterChip.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Tabs — the underline tab bar from detail screens (Legajo:
 * Información · Notas · Documentos…). Horizontally scrollable;
 * the active tab gets teal text and a teal underline.
 */
function Tabs({
  tabs = [],
  value,
  onChange,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "scrollbar-hide",
    style: {
      display: 'flex',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      overflowX: 'auto',
      ...style
    }
  }, rest), tabs.map(t => {
    const key = typeof t === 'string' ? t : t.key;
    const label = typeof t === 'string' ? t : t.label;
    const active = key === value;
    return /*#__PURE__*/React.createElement("button", {
      key: key,
      type: "button",
      onClick: () => onChange && onChange(key),
      style: {
        flex: '0 0 auto',
        padding: '12px 16px',
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--fw-medium)',
        whiteSpace: 'nowrap',
        background: 'transparent',
        border: 'none',
        borderBottom: `2px solid ${active ? 'var(--accent)' : 'transparent'}`,
        color: active ? 'var(--accent)' : 'var(--text-secondary)',
        cursor: 'pointer',
        transition: 'color var(--dur-base), border-color var(--dur-base)',
        WebkitTapHighlightColor: 'transparent'
      }
    }, label);
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

// ui_kits/servyar-app/lib.jsx
try { (() => {
/* Servyar app UI kit — shared helpers, lucide icon bridge, mock data.
   Exposes globals consumed by screens.jsx. */

// ── Lucide icon → React bridge ───────────────────────────────────────────────
function Lc({
  name,
  size = 18,
  strokeWidth = 1.75,
  color = 'currentColor',
  style
}) {
  const node = window.lucide && window.lucide.icons[name];
  if (!node) return null;
  const el = window.lucide.createElement(node);
  el.setAttribute('width', size);
  el.setAttribute('height', size);
  el.setAttribute('stroke-width', strokeWidth);
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      color,
      ...style
    },
    dangerouslySetInnerHTML: {
      __html: el.outerHTML
    }
  });
}

// ── Mock data ────────────────────────────────────────────────────────────────
const EMPLEADOS = [{
  id: '1042',
  nombre: 'Gabriel',
  apellido: 'Pérez',
  puesto: 'Operario de limpieza',
  cat: 'B',
  legajo: '1042',
  ingreso: '12/03/24',
  estado: 'activo'
}, {
  id: '0871',
  nombre: 'Lucía',
  apellido: 'Molina',
  puesto: 'Supervisora',
  cat: 'A',
  legajo: '0871',
  ingreso: '04/09/22',
  estado: 'activo'
}, {
  id: '1130',
  nombre: 'Diego',
  apellido: 'Suárez',
  puesto: 'Operario de seguridad',
  cat: 'B',
  legajo: '1130',
  ingreso: '21/01/25',
  estado: 'activo'
}, {
  id: '0654',
  nombre: 'Marina',
  apellido: 'Acosta',
  puesto: 'Operaria de limpieza',
  cat: 'C',
  legajo: '0654',
  ingreso: '17/06/21',
  estado: 'suspendido'
}, {
  id: '0420',
  nombre: 'Hernán',
  apellido: 'Vega',
  puesto: 'Operario de jardín',
  cat: 'B',
  legajo: '0420',
  ingreso: '03/11/20',
  estado: 'inactivo'
}, {
  id: '1201',
  nombre: 'Sofía',
  apellido: 'Ramírez',
  puesto: 'Operaria de limpieza',
  cat: 'C',
  legajo: '1201',
  ingreso: '28/02/25',
  estado: 'activo'
}];
const SERVICIOS = [{
  id: 's1',
  nombre: 'Limpieza Clínica San Jorge',
  cliente: 'Clínica San Jorge S.A.',
  loc: 'Av. Pellegrini 1420',
  tipo: 'recurrente',
  estado: 'activo',
  operarios: 6,
  turnos: 'M/T/N'
}, {
  id: 's2',
  nombre: 'Seguridad Torre Catalinas',
  cliente: 'Inmobiliaria Catalinas',
  loc: 'Bouchard 680',
  tipo: 'recurrente',
  estado: 'activo',
  operarios: 4,
  turnos: 'M/T'
}, {
  id: 's3',
  nombre: 'Mantenimiento Parque Norte',
  cliente: 'Municipalidad de Rosario',
  loc: 'Parque Norte s/n',
  tipo: 'recurrente',
  estado: 'suspendido',
  operarios: 0,
  turnos: 'M'
}, {
  id: 's4',
  nombre: 'Evento Expo Construir 2026',
  cliente: 'Expo Eventos S.R.L.',
  loc: 'La Rural, CABA',
  tipo: 'una_vez',
  estado: 'finalizado',
  operarios: 0,
  turnos: 'M/T'
}];
const MODULES = [{
  to: 'asistencia',
  label: 'Asistencia',
  icon: 'CalendarCheck',
  bg: 'var(--teal-600)',
  count: 38,
  sub: 'ficharon hoy'
}, {
  to: 'clientes',
  label: 'Clientes',
  icon: 'Building2',
  bg: 'var(--slate-700)',
  count: 23,
  sub: 'registrados'
}, {
  to: 'supervision',
  label: 'Control',
  icon: 'ClipboardCheck',
  bg: 'var(--amber-600)',
  count: 12,
  sub: 'serv. activos'
}, {
  to: 'deposito',
  label: 'Depósito',
  icon: 'Warehouse',
  bg: 'var(--slate-600)',
  count: 9,
  sub: 'máq. operativas'
}, {
  to: 'operativos',
  label: 'Operativos',
  icon: 'Star',
  bg: 'var(--accent-orange)',
  count: 3,
  sub: 'en curso'
}, {
  to: 'personal',
  label: 'Personal',
  icon: 'Users',
  bg: 'var(--teal-500)',
  count: 48,
  sub: 'activos'
}, {
  to: 'presupuestos',
  label: 'Presupuestos',
  icon: 'FileText',
  bg: 'var(--accent-indigo)',
  count: 4,
  sub: 'abiertos'
}, {
  to: 'servicios',
  label: 'Servicios',
  icon: 'Briefcase',
  bg: 'var(--accent-violet)',
  count: 12,
  sub: 'activos'
}];
const ALERTAS = [{
  sev: 'critica',
  titulo: 'Preocupacional vencido',
  desc: 'Acosta, Marina — venció hace 3 días'
}, {
  sev: 'advertencia',
  titulo: 'Período de prueba',
  desc: 'Ramírez, Sofía — vence en 6 días'
}, {
  sev: 'advertencia',
  titulo: 'Faltante de dotación',
  desc: 'Parque Norte — 2 operarios sin cubrir'
}];
const ESTADO_TONE = {
  activo: 'ok',
  operativa: 'ok',
  suspendido: 'warn',
  inactivo: 'off',
  finalizado: 'off'
};
const ESTADO_LABEL = {
  activo: 'Activo',
  suspendido: 'Suspendido',
  inactivo: 'Inactivo',
  finalizado: 'Finalizado'
};
Object.assign(window, {
  Lc,
  EMPLEADOS,
  SERVICIOS,
  MODULES,
  ALERTAS,
  ESTADO_TONE,
  ESTADO_LABEL
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/servyar-app/lib.jsx", error: String((e && e.message) || e) }); }

// ui_kits/servyar-app/screens.jsx
try { (() => {
/* Servyar app UI kit — screens + chrome + interactive router.
   Composes design-system components from window.ServyarSADesignSystem_00149d
   plus mock data/icons from lib.jsx. Exposes <ServyarApp/> on window. */

const DS = window.ServyarSADesignSystem_00149d;
const {
  Button,
  IconButton,
  Fab,
  Avatar,
  Badge,
  ListRow,
  StatTile,
  InfoSection,
  FilterChip,
  Tabs,
  Input,
  SearchInput,
  EmptyState
} = DS;
// EMPLEADOS, SERVICIOS, MODULES, ALERTAS, ESTADO_TONE, ESTADO_LABEL, Lc are globals from lib.jsx

// ── Section label ────────────────────────────────────────────────────────────
const SectionLabel = ({
  children,
  right
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  }
}, /*#__PURE__*/React.createElement("p", {
  style: {
    margin: 0,
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    letterSpacing: 'var(--ls-wide)',
    textTransform: 'uppercase',
    color: 'var(--text-muted)'
  }
}, children), right);

// ── Login ────────────────────────────────────────────────────────────────────
function LoginScreen({
  onLogin
}) {
  const [show, setShow] = React.useState(false);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100%',
      background: 'var(--slate-900)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '0 24px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      marginBottom: 32
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '0 0 12px',
      fontSize: 'var(--text-xs)',
      color: 'var(--slate-500)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--ls-widest)',
      fontWeight: 500
    }
  }, "Sistema de gesti\xF3n"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontSize: 'var(--text-3xl)',
      fontWeight: 700,
      color: 'var(--white)',
      letterSpacing: 'var(--ls-tight)'
    }
  }, "Servyar SA")), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--white)',
      borderRadius: 'var(--radius-xl)',
      padding: 24,
      boxShadow: 'var(--shadow-modal)'
    }
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      onLogin();
    },
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Email",
    type: "email",
    defaultValue: "lucia@servyar.com",
    placeholder: "usuario@servyar.com"
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Contrase\xF1a",
    type: show ? 'text' : 'password',
    defaultValue: "servyar2026",
    trailing: /*#__PURE__*/React.createElement("span", {
      onClick: () => setShow(s => !s),
      style: {
        cursor: 'pointer',
        display: 'inline-flex'
      }
    }, /*#__PURE__*/React.createElement(Lc, {
      name: show ? 'EyeOff' : 'Eye',
      size: 15
    }))
  }), /*#__PURE__*/React.createElement(Button, {
    type: "submit",
    variant: "primary",
    fullWidth: true,
    style: {
      marginTop: 4,
      padding: '13px 16px',
      borderRadius: 'var(--radius-lg)'
    }
  }, "Ingresar"))));
}

// ── Chrome (dark header + bottom nav) ────────────────────────────────────────
const NAV = [{
  to: 'home',
  label: 'Inicio',
  icon: 'Home'
}, {
  to: 'asistencia',
  label: 'Asistencia',
  icon: 'CalendarCheck'
}, {
  to: 'clientes',
  label: 'Clientes',
  icon: 'Building2'
}, {
  to: 'supervision',
  label: 'Control',
  icon: 'ClipboardCheck'
}, {
  to: 'deposito',
  label: 'Depósito',
  icon: 'Warehouse'
}, {
  to: 'personal',
  label: 'Personal',
  icon: 'Users'
}, {
  to: 'servicios',
  label: 'Servicios',
  icon: 'Briefcase'
}];
const BOTTOM = [{
  to: 'home',
  label: 'Inicio',
  icon: 'Home'
}, {
  to: 'personal',
  label: 'Personal',
  icon: 'Users'
}, {
  to: 'clientes',
  label: 'Clientes',
  icon: 'Building2'
}, {
  to: 'servicios',
  label: 'Servicios',
  icon: 'Briefcase'
}, {
  to: 'supervision',
  label: 'Control',
  icon: 'ClipboardCheck'
}];
function Header({
  route,
  go,
  onLogout
}) {
  return /*#__PURE__*/React.createElement("header", {
    style: {
      background: 'var(--slate-900)',
      color: 'var(--white)',
      position: 'sticky',
      top: 0,
      zIndex: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '10px 16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      borderBottom: '1px solid var(--slate-800)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      fontSize: 'var(--text-sm)',
      letterSpacing: 'var(--ls-tight)'
    }
  }, "Servyar SA"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-xs)',
      color: 'var(--slate-200)',
      fontWeight: 500
    }
  }, "Luc\xEDa Molina"), /*#__PURE__*/React.createElement(Avatar, {
    initials: "LM",
    tone: "slate",
    size: 24,
    ring: false,
    style: {
      background: 'var(--slate-700)',
      color: 'var(--white)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'relative',
      display: 'inline-flex'
    }
  }, /*#__PURE__*/React.createElement(IconButton, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "Bell",
      size: 17
    }),
    tone: "chrome",
    ariaLabel: "Alertas",
    size: 30,
    onClick: () => go('alertas')
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: -1,
      right: -1,
      minWidth: 14,
      height: 14,
      background: 'var(--red-500)',
      color: '#fff',
      fontSize: 9,
      fontWeight: 700,
      borderRadius: 999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 3px'
    }
  }, "3")), /*#__PURE__*/React.createElement(IconButton, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "LogOut",
      size: 17
    }),
    tone: "chrome",
    ariaLabel: "Cerrar sesi\xF3n",
    size: 30,
    onClick: onLogout
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("nav", {
    className: "scrollbar-hide",
    style: {
      display: 'flex',
      overflowX: 'auto'
    }
  }, NAV.map(n => {
    const active = n.to === route.name;
    return /*#__PURE__*/React.createElement("button", {
      key: n.to,
      onClick: () => go(n.to),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '10px 14px',
        flexShrink: 0,
        background: 'transparent',
        border: 'none',
        borderBottom: `2px solid ${active ? 'var(--teal-400)' : 'transparent'}`,
        color: active ? 'var(--white)' : 'var(--slate-400)',
        fontSize: 'var(--text-xs)',
        fontWeight: 500,
        whiteSpace: 'nowrap',
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement(Lc, {
      name: n.icon,
      size: 14,
      strokeWidth: 1.75
    }), n.label);
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      right: 0,
      top: 0,
      height: '100%',
      width: 32,
      pointerEvents: 'none',
      background: 'linear-gradient(to left, var(--slate-900), transparent)'
    }
  })));
}
function BottomNav({
  route,
  go
}) {
  return /*#__PURE__*/React.createElement("nav", {
    style: {
      position: 'sticky',
      bottom: 0,
      background: 'var(--white)',
      borderTop: '1px solid var(--stone-200)',
      display: 'flex',
      zIndex: 20
    }
  }, BOTTOM.map(n => {
    const active = n.to === route.name;
    return /*#__PURE__*/React.createElement("button", {
      key: n.to,
      onClick: () => go(n.to),
      style: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: '8px 0',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        color: active ? 'var(--teal-600)' : 'var(--slate-400)',
        fontSize: 'var(--text-xs)',
        fontWeight: 500
      }
    }, /*#__PURE__*/React.createElement(Lc, {
      name: n.icon,
      size: 20,
      strokeWidth: 1.75
    }), n.label);
  }));
}

// ── Home (admin/gerencia) ────────────────────────────────────────────────────
function HomeScreen({
  go
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '20px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: 28
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--text-sm)',
      color: 'var(--slate-400)'
    }
  }, "Buenas tardes,"), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: '2px 0 0',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--slate-800)'
    }
  }, "Luc\xEDa"), /*#__PURE__*/React.createElement(Badge, {
    tone: "accent",
    style: {
      marginTop: 8
    }
  }, "Gerencia")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, {
    right: /*#__PURE__*/React.createElement("a", {
      onClick: () => go('alertas'),
      style: {
        fontSize: 'var(--text-xs)',
        color: 'var(--teal-600)',
        fontWeight: 500,
        cursor: 'pointer'
      }
    }, "Ver todas (3)")
  }, "Alertas"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, ALERTAS.map((a, i) => {
    const red = a.sev === 'critica';
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      onClick: () => go('alertas'),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        borderRadius: 'var(--radius-xl)',
        cursor: 'pointer',
        background: red ? 'var(--red-50)' : 'var(--amber-50)',
        border: `1px solid ${red ? 'var(--red-200)' : 'var(--amber-200)'}`
      }
    }, /*#__PURE__*/React.createElement(Lc, {
      name: "AlertCircle",
      size: 16,
      color: red ? 'var(--red-500)' : 'var(--amber-500)'
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        color: red ? 'var(--red-700)' : 'var(--amber-700)'
      }
    }, a.titulo), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: '2px 0 0',
        fontSize: 'var(--text-xs)',
        color: red ? 'var(--red-600)' : 'var(--amber-600)',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap'
      }
    }, a.desc)));
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SectionLabel, null, "M\xF3dulos"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: 10
    }
  }, MODULES.map(m => /*#__PURE__*/React.createElement(StatTile, {
    key: m.to,
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: m.icon,
      size: 17,
      color: "#fff"
    }),
    iconBg: m.bg,
    count: m.count,
    sublabel: m.sub,
    label: m.label,
    onClick: () => go(NAV.some(n => n.to === m.to) || m.to === 'personal' || m.to === 'servicios' ? m.to : 'home')
  })))));
}

// ── Personal (list) ──────────────────────────────────────────────────────────
function PersonalScreen({
  go
}) {
  const [q, setQ] = React.useState('');
  const [filtro, setFiltro] = React.useState('todos');
  const filtros = [{
    key: 'todos',
    label: 'Todos'
  }, {
    key: 'activo',
    label: 'Activos'
  }, {
    key: 'inactivo',
    label: 'Inactivos'
  }, {
    key: 'suspendido',
    label: 'Suspendidos'
  }];
  const count = k => k === 'todos' ? EMPLEADOS.length : EMPLEADOS.filter(e => e.estado === k).length;
  const list = EMPLEADOS.filter(e => (filtro === 'todos' || e.estado === filtro) && (!q || `${e.apellido} ${e.nombre} ${e.legajo}`.toLowerCase().includes(q.toLowerCase())));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      minHeight: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'sticky',
      top: 0,
      background: 'var(--white)',
      borderBottom: '1px solid var(--stone-200)',
      padding: '12px 16px',
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(SearchInput, {
    placeholder: "Buscar por nombre o DNI\u2026",
    value: q,
    onChange: e => setQ(e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "scrollbar-hide",
    style: {
      display: 'flex',
      gap: 8,
      padding: '12px 16px',
      background: 'var(--stone-50)',
      borderBottom: '1px solid var(--stone-100)',
      overflowX: 'auto'
    }
  }, filtros.map(f => /*#__PURE__*/React.createElement(FilterChip, {
    key: f.key,
    label: f.label,
    count: count(f.key),
    active: filtro === f.key,
    onClick: () => setFiltro(f.key)
  }))), list.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "Users",
      size: 44,
      strokeWidth: 1
    }),
    message: "Sin resultados para esa b\xFAsqueda"
  }) : list.map(e => /*#__PURE__*/React.createElement(ListRow, {
    key: e.id,
    leading: /*#__PURE__*/React.createElement(Avatar, {
      initials: `${e.nombre[0]}${e.apellido[0]}`,
      tone: "teal"
    }),
    title: `${e.apellido}, ${e.nombre}`,
    subtitle: e.puesto,
    meta: `#${e.legajo} · Categoría ${e.cat} · ${e.ingreso}`,
    trailing: /*#__PURE__*/React.createElement(Badge, {
      tone: ESTADO_TONE[e.estado]
    }, ESTADO_LABEL[e.estado]),
    onClick: () => go('legajo', e.id)
  })), /*#__PURE__*/React.createElement(Fab, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "Plus",
      size: 24,
      color: "#fff"
    }),
    ariaLabel: "Nuevo empleado",
    position: "absolute"
  }));
}

// ── Legajo (detail) ──────────────────────────────────────────────────────────
function LegajoScreen({
  id,
  go
}) {
  const e = EMPLEADOS.find(x => x.id === id) || EMPLEADOS[0];
  const [tab, setTab] = React.useState('info');
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '12px 16px',
      background: 'var(--white)',
      borderBottom: '1px solid var(--stone-100)',
      position: 'sticky',
      top: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IconButton, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "ArrowLeft",
      size: 20
    }),
    tone: "accent",
    ariaLabel: "Volver",
    size: 30,
    onClick: () => go('personal')
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontWeight: 600,
      color: 'var(--slate-800)',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, e.apellido, ", ", e.nombre), /*#__PURE__*/React.createElement(IconButton, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "Pencil",
      size: 18
    }),
    tone: "accent",
    ariaLabel: "Editar",
    size: 30
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--white)',
      padding: '20px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      borderBottom: '1px solid var(--stone-100)'
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    initials: `${e.nombre[0]}${e.apellido[0]}`,
    tone: "teal",
    size: 64
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontSize: 'var(--text-lg)',
      fontWeight: 700,
      color: 'var(--slate-800)'
    }
  }, e.nombre, " ", e.apellido), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '2px 0 0',
      fontSize: 'var(--text-sm)',
      color: 'var(--slate-500)'
    }
  }, e.puesto), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: ESTADO_TONE[e.estado]
  }, ESTADO_LABEL[e.estado]), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-xs)',
      color: 'var(--slate-400)',
      fontWeight: 500
    }
  }, "Legajo #", e.legajo)))), /*#__PURE__*/React.createElement(Tabs, {
    tabs: [{
      key: 'info',
      label: 'Información'
    }, {
      key: 'notas',
      label: 'Notas'
    }, {
      key: 'docs',
      label: 'Documentos'
    }, {
      key: 'lic',
      label: 'Licencias'
    }, {
      key: 'unif',
      label: 'Uniformes'
    }, {
      key: 'asis',
      label: 'Asistencia'
    }],
    value: tab,
    onChange: setTab
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 16
    }
  }, tab === 'info' ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(InfoSection, {
    title: "Identificaci\xF3n",
    rows: [['Legajo N°', e.legajo], ['DNI', '32.145.678'], ['CUIL', '20-32145678-3']]
  }), /*#__PURE__*/React.createElement(InfoSection, {
    title: "Contacto",
    rows: [['Teléfono', '341 555-2210'], ['Email', 'g.perez@mail.com']]
  }), /*#__PURE__*/React.createElement(InfoSection, {
    title: "Datos personales",
    rows: [['Nacimiento', '08/07/1991'], ['Nacionalidad', 'Argentina'], ['Estado civil', 'Soltero/a']]
  }), /*#__PURE__*/React.createElement(InfoSection, {
    title: "Situaci\xF3n laboral",
    rows: [['Ingreso', e.ingreso], ['Categoría', e.cat], ['Jornada', 'Completa'], ['Obra social', 'OSECAC']]
  })) : tab === 'docs' ? /*#__PURE__*/React.createElement(DocsTab, null) : /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '40px 0',
      textAlign: 'center',
      color: 'var(--slate-400)',
      fontSize: 'var(--text-sm)'
    }
  }, "Contenido de \xAB", {
    notas: 'Notas',
    lic: 'Licencias',
    unif: 'Uniformes',
    asis: 'Asistencia'
  }[tab], "\xBB.")));
}
function DocsTab() {
  const docs = [{
    t: 'DNI',
    est: 'ok',
    estLabel: 'Cargado'
  }, {
    t: 'Constancia de CUIL',
    est: 'ok',
    estLabel: 'Cargado'
  }, {
    t: 'Preocupacional',
    est: 'crit',
    estLabel: 'Vencido'
  }, {
    t: 'Alta temprana ARCA',
    est: 'warn',
    estLabel: 'Por vencer'
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, docs.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: 'var(--white)',
      border: '1px solid var(--stone-100)',
      borderRadius: 'var(--radius-lg)',
      padding: '12px 14px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 'var(--radius-md)',
      background: 'var(--stone-100)',
      color: 'var(--slate-500)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Lc, {
    name: "FileText",
    size: 17
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 'var(--text-sm)',
      fontWeight: 500,
      color: 'var(--slate-800)'
    }
  }, d.t), /*#__PURE__*/React.createElement(Badge, {
    tone: d.est
  }, d.estLabel))));
}

// ── Servicios (list) ─────────────────────────────────────────────────────────
function ServiciosScreen() {
  const [q, setQ] = React.useState('');
  const [filtro, setFiltro] = React.useState('todos');
  const filtros = [{
    key: 'todos',
    label: 'Todos'
  }, {
    key: 'activo',
    label: 'Activos'
  }, {
    key: 'suspendido',
    label: 'Suspendidos'
  }, {
    key: 'finalizado',
    label: 'Finalizados'
  }];
  const count = k => k === 'todos' ? SERVICIOS.length : SERVICIOS.filter(s => s.estado === k).length;
  const list = SERVICIOS.filter(s => (filtro === 'todos' || s.estado === filtro) && (!q || `${s.nombre} ${s.cliente}`.toLowerCase().includes(q.toLowerCase())));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      minHeight: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'sticky',
      top: 0,
      background: 'var(--white)',
      borderBottom: '1px solid var(--stone-200)',
      padding: '12px 16px',
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(SearchInput, {
    placeholder: "Buscar por servicio o cliente\u2026",
    value: q,
    onChange: e => setQ(e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "scrollbar-hide",
    style: {
      display: 'flex',
      gap: 8,
      padding: '12px 16px',
      background: 'var(--stone-50)',
      borderBottom: '1px solid var(--stone-100)',
      overflowX: 'auto'
    }
  }, filtros.map(f => /*#__PURE__*/React.createElement(FilterChip, {
    key: f.key,
    label: f.label,
    count: count(f.key),
    active: filtro === f.key,
    onClick: () => setFiltro(f.key)
  }))), list.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "Briefcase",
      size: 44,
      strokeWidth: 1
    }),
    message: "No hay servicios para ese filtro"
  }) : list.map(s => /*#__PURE__*/React.createElement(ListRow, {
    key: s.id,
    leading: /*#__PURE__*/React.createElement("div", {
      style: {
        width: 44,
        height: 44,
        borderRadius: 'var(--radius-lg)',
        background: 'var(--accent-soft-bg)',
        color: 'var(--teal-700)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }
    }, /*#__PURE__*/React.createElement(Lc, {
      name: "Briefcase",
      size: 20
    })),
    title: s.nombre,
    subtitle: s.cliente,
    meta: `${s.estado === 'activo' ? s.operarios + ' operarios' : s.turnos + ' · turnos'} · ${s.loc}`,
    trailing: /*#__PURE__*/React.createElement(Badge, {
      tone: ESTADO_TONE[s.estado]
    }, ESTADO_LABEL[s.estado]),
    showChevron: true
  })), /*#__PURE__*/React.createElement(Fab, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: "Plus",
      size: 24,
      color: "#fff"
    }),
    ariaLabel: "Nuevo servicio",
    position: "absolute"
  }));
}

// ── Placeholder for un-built modules ─────────────────────────────────────────
function Placeholder({
  route
}) {
  const meta = {
    asistencia: ['CalendarCheck', 'Asistencia', 'Fichadas con geolocalización y presentismo.'],
    clientes: ['Building2', 'Clientes', 'ABM de clientes, localizaciones y contactos.'],
    supervision: ['ClipboardCheck', 'Control', 'Dashboard operativo: dotación real vs. planeada.'],
    deposito: ['Warehouse', 'Depósito', 'Máquinas, materiales, pedidos y uniformes.'],
    alertas: ['Bell', 'Alertas', 'Vencimientos, faltantes y novedades del día.']
  }[route.name] || ['CircleHelp', route.name, ''];
  return /*#__PURE__*/React.createElement(EmptyState, {
    icon: /*#__PURE__*/React.createElement(Lc, {
      name: meta[0],
      size: 44,
      strokeWidth: 1
    }),
    message: `${meta[1]} — ${meta[2]}`
  });
}

// ── App ──────────────────────────────────────────────────────────────────────
function ServyarApp() {
  const [authed, setAuthed] = React.useState(false);
  const [route, setRoute] = React.useState({
    name: 'home',
    param: null
  });
  const go = (name, param = null) => setRoute({
    name,
    param
  });
  let screen;
  if (route.name === 'home') screen = /*#__PURE__*/React.createElement(HomeScreen, {
    go: go
  });else if (route.name === 'personal') screen = /*#__PURE__*/React.createElement(PersonalScreen, {
    go: go
  });else if (route.name === 'legajo') screen = /*#__PURE__*/React.createElement(LegajoScreen, {
    id: route.param,
    go: go
  });else if (route.name === 'servicios') screen = /*#__PURE__*/React.createElement(ServiciosScreen, null);else screen = /*#__PURE__*/React.createElement(Placeholder, {
    route: route
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "phone"
  }, !authed ? /*#__PURE__*/React.createElement(LoginScreen, {
    onLogin: () => {
      setAuthed(true);
      go('home');
    }
  }) : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }
  }, /*#__PURE__*/React.createElement(Header, {
    route: route,
    go: go,
    onLogout: () => setAuthed(false)
  }), /*#__PURE__*/React.createElement("main", {
    style: {
      flex: 1,
      overflowY: 'auto',
      background: 'var(--stone-50)',
      position: 'relative'
    }
  }, screen), /*#__PURE__*/React.createElement(BottomNav, {
    route: route,
    go: go
  })));
}
window.ServyarApp = ServyarApp;
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(ServyarApp, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/servyar-app/screens.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Fab = __ds_scope.Fab;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.InfoSection = __ds_scope.InfoSection;

__ds_ns.ListRow = __ds_scope.ListRow;

__ds_ns.StatTile = __ds_scope.StatTile;

__ds_ns.EmptyState = __ds_scope.EmptyState;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.SearchInput = __ds_scope.SearchInput;

__ds_ns.FilterChip = __ds_scope.FilterChip;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
