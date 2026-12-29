# Camper Card

Dashboard card for Home Assistant: a caravan, motorhome or camper van in side view with tanks, battery, solar and lights, plus levelling with chock heights. German and English. Works without internet. No integration needed, the card reads entities you already have.

*Deutsch:* Dashboard-Karte für Home Assistant: Wohnwagen, Wohnmobil oder Camper Van in der Seitenansicht mit Tanks, Batterie, Solar und Licht, dazu Ausrichten mit Keilhöhen. Deutsch und Englisch, funktioniert ohne Internet, braucht keine Integration.

> **Status: early test version (0.9.0).** Feedback is very welcome, please open an [issue](https://github.com/F30onAir/ha-camper-card/issues). Vehicle outlines are self-drawn generic approximations, not manufacturer drawings.

<p align="center"><img src="https://raw.githubusercontent.com/F30onAir/ha-camper-card/main/docs/images/overview-dark.png" alt="Camper Card in dark theme: caravan in side view with lit windows, solar panel, battery, fresh water tank and gas bottle, tiles for battery, solar, water, gas and temperatures below" width="640"></p>

## Features

- Side view with 9 outlines: caravan (rounded, angular, twin axle), motorhome (semi-integrated, alcove, integrated), camper van (high roof, pop-up roof, panel van of the Ducato / Boxer / Jumper type)
- Fresh water, grey water (motorhome and van), one or two gas bottles, battery, one or two solar sources (roof and solar bag), charger
- Temperatures inside, outside, fridge and freezer, inside humidity with a "too humid" hint
- Heating, hot water and air conditioning: tiles with current and target temperature for up to 4 `climate` entities, tap to open the Home Assistant dialog
- Remaining battery time ("lasts approx. 10 h", "full in approx. 2 h") from charge, power and capacity
- Solar yield of today below the current solar power
- "Too warm" hint for fridge and freezer, with your own limits
- Frost warning when there is water in a tank and it gets too cold
- Rename every tile in your own language, for example "Färskvatten" or "Gas left"
- Windows light up with the inside light, outside light, water pump or taps as a switch, plus up to 6 switches of your own (fridge, heater, boiler …)
- Up to 6 sensor tiles of your own (starter battery, second tank, door contact …), with optional warning limits
- Charge source: solar, charger, both or unknown, derived from your sensors
- Alarm system, for example Alarmo: state with a shield at the door, exit and entry delay, arm and disarm, open sensors, "arm anyway"
- Levelling: spirit level from two tilt sensors, chock height per wheel, for caravans also the jockey wheel
- Departure check: a list for before you drive off, with points the card checks from your sensors and points you tick off yourself (`departure: true`)
- Overview, levelling and departure check in one card with tabs, or as separate cards (`show: overview`, `show: leveling`, `show: departure`)
- Sensors that are assigned but offline show "offline", unassigned parts are hidden
- Landscape layout for tablets: vehicle on the left, tiles on the right, everything at a glance
- Visual editor, light and dark theme, phone and tablet

## Sensors and switches

The card is only the display. It has no integration of its own and talks to no device directly. It reads entities that already exist in Home Assistant, no matter how they get there: Zigbee, Bluetooth, ESPHome, MQTT, Victron, Shelly and so on. Everything is optional. Start with one or two sensors, parts without an entity are hidden.

| Field | Entity | Value | Typical source |
|---|---|---|---|
| `battery` | sensor | % | state of charge from a BMS or battery monitor |
| `battery_power` | sensor | W, positive = charging | BMS or shunt |
| `solar` | sensor | W | solar charge controller |
| `solar2` | sensor | W | second charge controller, for example a solar bag, see below |
| `solar_energy`, `solar2_energy` | sensor | kWh or Wh | yield of today from the charge controller, resets every day |
| `charger` | switch | on/off | smart plug or relay in front of the mains charger |
| `charger_power` | sensor | W | power metering of that plug |
| `fresh`, `grey` (motorhome, van) | sensor | % | tank level sensor (ultrasonic, pressure, probes) |
| `gas` | sensor | % | gas bottle level sensor |
| `gas_availability` | any | – | raw sensor behind a gas template, shows "offline" instead of 0 % |
| `gas2`, `gas2_availability` | sensor, any | % | second gas bottle, shown as "Gas 1" and "Gas 2" |
| `temp_inside`, `temp_outside`, `temp_fridge`, `temp_freezer` | sensor | °C or °F | any temperature sensor |
| `humidity_inside` | sensor | % | any humidity sensor, shown with the inside temperature |
| `pump` | switch or light | on/off | water pump or taps, tap the card to switch |
| `light_inside`, `light_outside` | switch or light | on/off | lights, tap the card to switch |
| `switches:` (list) | switch, light, input_boolean, fan | on/off | up to 6 switches of your own, tap to switch |
| `sensors:` (list) | sensor, binary_sensor, input_number, number | any | up to 6 sensors of your own, display only, see below |
| `climate:` (list) | climate | °C or °F | up to 4 heaters, boilers or air conditioners, display only, see below |
| `alarm` | alarm_control_panel | state | Alarmo or any other alarm panel, see below |
| `pitch`, `roll` | sensor | ° (also %, rad, mrad) | tilt sensor, lengthwise and sideways |

Number fields also take `input_number` and `number`, switch fields also `input_boolean`. With helpers you can try the card before any hardware is installed.

**Tile names.** Every tile and switch can get your own label under `names:` (in the editor: "Tile names"), in any language. Empty means the default name. Status texts and the levelling instructions stay in English or German.

**Remaining battery time.** Set `battery_capacity` (Ah) and the card estimates from `battery` (%) and `battery_power` how long the battery lasts when discharging, or when it is full when charging. `battery_power` may be in W, kW or A (A works without conversion), `battery_voltage` defaults to 12.8 V. Below 5 W, or when the battery is empty, the card shows no time. It is an estimate based on the current power, a BMS with its own "time remaining" sensor may be more precise.

**Frost warning.** When a tank holds water (more than 2 %) and the temperature falls below `frost_temp` (default 3 °C), the tank tile says "Frost risk" and the tank in the side view gets a snowflake. Tanks inside the body use the inside temperature first, underfloor tanks the outside temperature first. Turn it off with `frost_warning: false`.

**Humidity.** `humidity_inside` appears below the inside temperature, or as its own tile without one. From `humidity_max` (default 70 %) the card shows "too humid".

**Heating, hot water and air conditioning.** Under `climate:` (in the editor: "Climate") you can add up to 4 `climate` entities, no matter which heater or integration they come from. Each entry has an `entity` and optionally `name` and `icon` (for example `mdi:water-boiler`). The tile shows the current temperature, below it the target and what the device is doing. Tap it to open the Home Assistant dialog, where you switch the device and set the target. The tile itself never switches anything, so an accidental tap on it cannot start a gas heater. The tile says "heating" only when the device reports that it is heating right now. If the integration does not report this, for example `truma_inetbox`, the tile shows the selected mode ("Heat") instead.

**Your own switches.** Under `switches:` (in the editor: "More switches") you can add up to 6 entities, each with an optional `name` and `icon` (for example `mdi:fridge`). Without a name the card uses the name from Home Assistant. In the editor, the box "Order of your switches" below the form moves them up and down with arrows, the card shows them in that order.

**Your own sensors.** Under `sensors:` (in the editor: "More sensors") you can add up to 6 tiles for anything else, for example the starter battery, an external tank, a router or a door contact. Each entry has an `entity` and optionally `name`, `icon`, `min` and `max`. Below `min` or above `max` the tile turns orange and says "too low" or "too high", in the unit of the sensor. Values in % get a bar, text states such as "Open" are shown as Home Assistant words them. The decimals follow the display precision set in Home Assistant. With two or more, the box "Order of your sensors" in the editor sorts them.

**Fridge and freezer.** With `fridge_max` or `freezer_max` (°C) the tile says "too warm" above that temperature, for example `fridge_max: 8` and `freezer_max: -12`. Without a limit there is no hint, so a fridge that is switched off in winter does not warn all the time.

**Solar yield today.** Assign the daily energy counter of your charge controller as `solar_energy` (kWh or Wh) and the solar tile adds "today 1.2 kWh". With `solar2_energy` for the second source the card shows the total. Without a power sensor the yield gets its own tile.

**Wrong unit.** Power fields need the current power, not an energy counter. If a sensor in kWh, Ah, V or % is assigned as power, the card does not calculate with it and says so on the tile, for example "power sensor reports kWh instead of W".

**Alarm system.** Assign an `alarm_control_panel` entity as `alarm`, for example from [Alarmo](https://github.com/nielsfaber/alarmo). The card shows the state with a shield at the door, who switched it, the remaining exit or entry delay and a red notice when the alarm goes off. Tap the alarm header to open the Home Assistant dialog. The buttons arm in the modes your panel offers (with Alarmo: the modes enabled there) or disarm it. A code field appears only when the panel asks for a code for the next step, and the card never stores the code. Disarming without a code needs press and hold, so it cannot happen by accident. With Alarmo the card also names the open sensors when arming failed ("Not armed: Roof hatch open") and the sensor that set off the alarm, and offers "Arm anyway", which bypasses the open sensors (`alarmo.arm` with `force`). With `alarm_controls: false` the card only shows the state.

**Departure check.** With `departure: true` (editor: "Departure check") the card gets a third tab with everything to check before you drive off. It only displays, it never switches anything.

- *Checked by the card:* pump, lights and charger if they are assigned (done when off, `auto: false` leaves them out), plus your own points with an `entity`. Without further settings a contact, switch or light counts as done when it is off or closed, a cover or valve when closed and a lock when locked. Use `state` for a different target or `min` and `max` for a range. If a sensor is offline or the target is not clear, the card says "please check yourself" and you tick the point off by hand. It never counts such a point as done on its own.
- *Tick off yourself:* a preselection that fits your vehicle type, for example lockers, windows, gas bottle, shore power, steadies, chocks, jockey wheel, hitch, plug and handbrake. Choose the points in the editor or with `standard`, and add your own as plain text under `items` (up to 10 own points in total).

Ticks last 12 hours, so nothing from the last trip is still ticked, and they are stored only in the browser of the device you use. The list does not replace the walk around the vehicle.

**Separate cards.** By default the card shows all views with tabs. With `show: overview` (editor: "Show" → "Overview only") it shows only the side view, tiles and switches, with `show: leveling` only the levelling view and with `show: departure` only the departure check. For separate cards, add the card several times with the same entities, once with each setting.

**Tablet in landscape.** When the card is at least 740 px wide and the screen is in landscape, the vehicle, alarm system and switches move to the left and the tiles to the right, so a wall tablet shows everything without scrolling in most setups. In portrait and on the phone everything stays stacked, and turning the tablet switches over by itself. For the full screen, put the card alone into a view of the type "Panel (single card)", it then also uses the height. `layout: stacked` (editor: "Arrangement") always keeps the stacked view, `layout: wide` places both parts side by side from 640 px, also in portrait.

**Two solar sources.** With `solar2` assigned, the solar tile shows the total and both values below it, for example "Solar 1 210 W · Solar 2 95 W". Name them under `names:` (`solar`, `solar2`), for example "Roof" and "Solar bag". The roof panel in the side view shows the total, and the total counts for the charge source. A source that is offline is shown as "offline" and left out of the total. kW readings are converted to W.

**Charge source.** A BMS only measures the total at the battery. The card counts the battery as charging above 5 W and then looks at the sources: solar above 5 W means solar. The charger counts when its switch is on and its plug draws at least `charger_min_power` (default 10 W). If only one of the two is assigned, that one decides. If both are assigned and one of them is offline, the charger does not count, also with `offline: hide`, where its tile is hidden. Power readings in kW (battery, solar, charger) are converted to W, battery power in A counts via `battery_voltage`. The card shows solar, charger, both, or "unknown" if no source explains the charging.

**Tested in a real caravan:** LiFePO4 battery with Bluetooth BMS via [BMS BLE](https://github.com/patman15/BMS_BLE-HA) (HACS), gas bottle via the built-in Mopeka integration, fresh water via an E-Waterlevel Bluetooth sensor read by an ESP32 with [esphome-ewaterlevel](https://github.com/Fabian-Schmidt/esphome-ewaterlevel), taps via a Zigbee switch. Not tested yet: a real tilt sensor (levelling was checked with simulated values).

<details>
<summary>Tank or gas sensor reports mm or litres instead of %</summary>

Create a template sensor (Settings → Devices & services → Helpers → Template → Sensor), unit `%`, and assign it in the card. Example for a gas sensor in mm, set `full` to the reading of a full bottle:

```jinja
{% set mm = states('sensor.gas_tank_level') | float(0) %}
{% set full = 300 %}
{{ [mm / full * 100, 100] | min | round(0) }}
```

Then set `gas_availability` to `sensor.gas_tank_level`, so the card shows "offline" instead of 0 % when the bottle sensor is out of range.

</details>

<details>
<summary>Tilt sensor with ESPHome (example, not tested yet)</summary>

An ESP32 with an MPU6050 board, mounted flat with the x axis in driving direction:

```yaml
i2c:
  sda: GPIO21
  scl: GPIO22

sensor:
  - platform: mpu6050
    address: 0x68
    update_interval: 500ms
    accel_x: { id: ax, internal: true }
    accel_y: { id: ay, internal: true }
    accel_z: { id: az, internal: true }
  - platform: template
    name: Tilt length
    unit_of_measurement: "°"
    accuracy_decimals: 1
    update_interval: 1s
    lambda: |-
      return atan2(id(ax).state, sqrt(id(ay).state * id(ay).state + id(az).state * id(az).state)) * 180 / M_PI;
    filters:
      - sliding_window_moving_average: { window_size: 10, send_every: 1 }
  - platform: template
    name: Tilt side
    unit_of_measurement: "°"
    accuracy_decimals: 1
    update_interval: 1s
    lambda: |-
      return atan2(id(ay).state, sqrt(id(ax).state * id(ax).state + id(az).state * id(az).state)) * 180 / M_PI;
    filters:
      - sliding_window_moving_average: { window_size: 10, send_every: 1 }
```

If a direction is reversed or the axes are swapped, fix it in the card editor (invert, swap axes), then press the zero-point button while the vehicle stands level.

</details>

*Deutsch:* Die Karte ist nur die Anzeige und bringt keine eigene Integration mit. Sie liest Entitäten, die schon in Home Assistant sind, egal ob über Zigbee, Bluetooth, ESPHome, MQTT oder Victron. Tanks, Gas und Batterie in %, Leistungen in W, Neigung in Grad. Alles ist optional, fehlende Teile werden ausgeblendet. Bis zu zwei Gasflaschen und zwei Solarquellen (z. B. Dach und Solartasche, die Kachel zeigt die Summe und beide Werte), jede Kachel lässt sich unter `names:` selbst benennen. Neu in 0.3: Temperatur außen und Gefrierfach, Luftfeuchte innen mit Hinweis „zu feucht“, Restlaufzeit der Batterie (mit `battery_capacity` in Ah), Frostwarnung für Tanks mit Wasser und bis zu sechs eigene Schalter unter `switches:`. Neu in 0.4: Alarmanlage unter `alarm`, zum Beispiel Alarmo, mit Schild an der Tür, Restzeit der Verzögerung, Scharf- und Unscharfschalten (Unscharf ohne Code nur durch Gedrückthalten, der Code wird nie gespeichert), offenen Sensoren und „Trotzdem scharf schalten“. Neu in 0.5.1: nur Übersicht oder nur Ausrichten (`show`, damit auch als zwei getrennte Karten) und eigene Schalter im Editor per Pfeil sortieren. Neu in 0.6: bis zu sechs eigene Sensor-Kacheln unter `sensors:` mit Warnschwellen (zum Beispiel Starterbatterie), Hinweis „zu warm“ für Kühlschrank und Gefrierfach (`fridge_max`, `freezer_max`), Solarertrag heute (`solar_energy`) und ein Hinweis, wenn statt der Leistung ein Energiezähler zugewiesen ist. Neu in 0.7: Abfahrtskontrolle (`departure: true`) als eigene Ansicht. Pumpe, Licht, Ladegerät und eigene Sensoren prüft die Karte, den Rest (zum Beispiel Stützen, Keile, Kupplung) hakst du selbst ab. Haken gelten 12 Stunden und nur auf dem jeweiligen Gerät, geschaltet wird nichts. Neu in 0.8: Anordnung fürs Querformat auf Tablets. Links stehen Fahrzeug, Alarmanlage und Schalter, rechts die Kacheln. Hochkant und auf dem Handy bleibt alles untereinander, abschaltbar mit `layout: stacked`. Neu in 0.9: Heizung, Warmwasser und Klimaanlage unter `climate:`, bis zu vier `climate`-Entitäten aus beliebigen Einbindungen. Die Kachel zeigt Ist, Soll und Zustand, Antippen öffnet den Dialog von Home Assistant, die Karte selbst schaltet dort nichts. Getestet im Wohnwagen mit Bluetooth-BMS (BMS BLE), Mopeka-Gassensor, E-Waterlevel über ESPHome und Zigbee-Schalter.

## Screenshots

On a tablet in landscape the vehicle is on the left and the tiles are on the right.

<p align="center"><img src="https://raw.githubusercontent.com/F30onAir/ha-camper-card/main/docs/images/tablet-landscape.png" alt="Landscape layout: large side view with switches below it on the left, two columns of tiles for battery, solar, water, gas and temperatures on the right" width="860"></p>

Levelling: what to do first, spirit level and chock plan (light theme).

<p align="center"><img src="https://raw.githubusercontent.com/F30onAir/ha-camper-card/main/docs/images/leveling-light.png" alt="Levelling view: status not level, chock 3.5 cm under the right wheel, lower the nose 10.5 cm with the jockey wheel, spirit level and chock plan from above" width="640"></p>

The 9 outlines, each with tanks, battery and solar. All are self-drawn approximations without logos.

<p align="center"><img src="https://raw.githubusercontent.com/F30onAir/ha-camper-card/main/docs/images/outlines.png" alt="Nine vehicle outlines: caravan rounded, angular and twin axle, motorhome semi-integrated, alcove and integrated, camper van with high roof, pop-up roof and as a Ducato-type panel van" width="860"></p>

The images are rendered from the real card with sample data (`docs/shots.html`).

## Installation (HACS / Marketplace)

From Home Assistant 2026.11 HACS is built in as the **Marketplace**, the steps stay the same.

1. Open HACS or Marketplace and search for **Camper Card**
2. Open **Camper Card** and download it
3. Reload the browser (in the companion app: reset the frontend cache in the app settings)
4. Edit a dashboard → **Add card** → **Camper Card**, then pick your entities in the editor

**If the search does not find it** (for example because HACS has not refreshed its list yet), add it as a custom repository first and then continue with step 2:

1. HACS or Marketplace → ⋮ (top right) → **Custom repositories**
2. Repository: `https://github.com/F30onAir/ha-camper-card`, type: **Dashboard**

*Deutsch:* In HACS bzw. ab Home Assistant 2026.11 im Marketplace nach **Camper Card** suchen → herunterladen → Browser neu laden → Dashboard bearbeiten → **Karte hinzufügen** → **Camper Card**. Findet die Suche die Karte nicht: ⋮ → **Benutzerdefinierte Repositories** → `https://github.com/F30onAir/ha-camper-card`, Typ **Dashboard**, danach wie oben herunterladen.

## Example

```yaml
type: custom:camper-card
name: Wohnwagen
vehicle: caravan          # caravan | motorhome | van
outline: caravan_round    # caravan_round, caravan_box, caravan_tandem, mh_semi, mh_alcove, mh_integrated, van_high, van_popup, van_ducato
show: all                 # all (tabs) | overview | leveling | departure
layout: auto              # auto (side by side in landscape) | wide | stacked
offline: grey             # grey | hide (assigned but offline)
battery_capacity: 100     # Ah, optional, shows the remaining time
battery_voltage: 12.8     # V, nominal voltage, default 12.8
frost_temp: 3             # °C, frost warning below (frost_warning: false turns it off)
humidity_max: 70          # %, "too humid" from here
fridge_max: 8             # °C, optional, "too warm" above
freezer_max: -12          # °C, optional
alarm_controls: true      # false = alarm state only, no buttons
entities:
  battery: sensor.battery_soc
  battery_power: sensor.battery_power      # W, positive = charging
  solar: sensor.solar_power
  solar2: sensor.solar_bag_power          # optional, second solar source
  solar_energy: sensor.solar_yield_today   # optional, kWh or Wh
  charger: switch.charger                  # optional, shows the charger as a source
  charger_power: sensor.charger_plug_power
  fresh: sensor.fresh_water_percent
  grey: sensor.grey_water_percent          # motorhome and van only
  gas: sensor.gas_percent
  gas_availability: sensor.gas_raw_sensor  # shows "offline" instead of 0 % when this one is unavailable
  gas2: sensor.gas_bottle_2_percent        # optional second bottle
  temp_inside: sensor.inside_temperature
  humidity_inside: sensor.inside_humidity
  temp_outside: sensor.outside_temperature
  temp_fridge: sensor.fridge_temperature
  temp_freezer: sensor.freezer_temperature
  pump: switch.water_pump
  light_inside: light.inside
  light_outside: light.awning
  pitch: sensor.tilt_length                # degrees (also %, rad, mrad)
  roll: sensor.tilt_side
  alarm: alarm_control_panel.alarmo        # optional, for example Alarmo
switches:                 # optional, up to 6
  - entity: switch.fridge
    name: Fridge
    icon: mdi:fridge
  - switch.water_heater   # short form, name from Home Assistant
sensors:                  # optional, up to 6, display only
  - entity: sensor.starter_battery_voltage
    name: Starter battery
    icon: mdi:car-battery
    min: 12.2             # optional, warn below
  - entity: sensor.external_tank
    max: 95               # optional, warn above
  - binary_sensor.door    # short form
climate:                  # optional, up to 4, tap opens the Home Assistant dialog
  - entity: climate.truma_room
    name: Heating
  - entity: climate.truma_water
    name: Hot water
    icon: mdi:water-boiler
departure:                # optional, departure: true is enough for the defaults
  standard: [lockers, windows, gas, shore, steadies, chocks, jockey, hitch, plug, handbrake]   # also: roof, awning, step
  auto: true              # also check pump, lights and charger
  items:                  # optional, up to 10
    - Bikes secured       # plain text = tick off yourself
    - binary_sensor.roof_hatch   # done when closed
    - entity: sensor.starter_battery_voltage
      name: Starter battery
      min: 12.2           # done from here
    - entity: binary_sensor.trailer_plug
      state: "on"         # done in this state
names:                    # optional, any language, empty = default
  fresh: Färskvatten
  gas: Gas left
  gas2: Gas right
  pump: Taps
leveling:
  track: 215        # cm, wheel centre to wheel centre
  base: 430         # cm, caravan: axle to jockey wheel, motorhome/van: wheelbase
  max_wedge: 12     # cm, warn above
  steps: 3, 6, 9    # optional chock steps
  tolerance: 0.2    # degrees counted as level
```

Tank and battery sensors are expected in percent. Sign convention for tilt: `pitch > 0` means nose or front up, `roll > 0` means right side up (in driving direction). Use `invert_pitch`, `invert_roll`, `swap_axes` and the zero-point button in the editor to match your sensor.

## Support

If you like the card, you can support development with a voluntary coffee:

<a href="https://buymeacoffee.com/f30onair"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="50"></a>

## License

MIT, see [LICENSE](LICENSE).

## Development

No npm packages are needed. With Node.js 22 or newer:

```bash
npm run build   # writes dist/camper-card.js
npm test        # levelling maths, charge sources, alarm logic, departure check, config, editor mapping, build output
```

`test/harness.html` shows the built card with simulated Home Assistant data. Serve the project folder with any static web server and open that page.

`test/availability.html` runs browser regressions for sensor outages, more-info links, keyboard focus and view restoration. Serve the project folder and open the page; the results should show zero failures. Append `?bundle` to test the generated `dist/camper-card.js` after building. These checks use simulated Home Assistant states and need no external packages.
