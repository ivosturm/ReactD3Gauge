## ReactGauge
A fully customizable Gauge Chart / Speedometer based on D3 and React

## Features
- Configurable minimum and maximum values, taken from attributes or fixed values
- Colored range sections that must start at 0 and end at 100
- Optional rounding, value label and needle animation (easing)
- Optional on-click action
- Keyboard and screen reader support: a `meter` role with value attributes, or a focusable `button` role when an on-click action is set

## Usage
1. Add the `valcon.ReactGauge` widget to a page.
2. Connect the value attribute (decimal or integer).
3. Optionally connect min and max attributes, or enter fixed values.
4. Define the range sections. The first section must start at 0, each next section must start where the previous one ended, and the last section must end at 100.
5. Optionally configure an on-click action.

If the range sections or the min/max values are invalid, the widget shows an error message instead of the gauge. If the value is empty, the widget renders nothing.

## Upgrading from 1.x
Version 2.0.0 targets Mendix 10 and React 18. The widget ID and package path changed to `valcon.reactgauge.ReactGauge`, so existing pages must add the widget again after importing this version. Property names are unchanged.
