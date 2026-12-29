/*! Camper Card 0.9.0 | Home Assistant dashboard card | outlines are generic approximations, no manufacturer drawings */
(() => {
'use strict';

// ---- i18n.js ----
const STRINGS = {
  de: {
    overview: 'Übersicht', level: 'Ausrichten', dep: 'Abfahrt', battery: 'Batterie', power: 'Leistung', solar: 'Solar', fresh: 'Frischwasser', grey: 'Grauwasser', gas: 'Gas',
    tempIn: 'Innen', tempFridge: 'Kühlschrank', pump: 'Wasserpumpe', lightIn: 'Licht innen', lightOut: 'Licht außen', charger: 'Ladegerät',
    offline: 'offline', on: 'an', off: 'aus', charging: 'lädt', discharging: 'entlädt', idle: 'Ruhe', tankLow: 'Tank fast leer',
    shortFresh: 'Frisch', shortGrey: 'Grau', approx: 'Allgemeiner Umriss, Annäherung', exag: 'Neigung überhöht', side: 'seitlich', long: 'längs',
    levelOk: 'Steht waagerecht', notLevel: 'Noch nicht waagerecht', pillOk: 'Waagerecht', pillNo: 'Nicht waagerecht',
    tiltOff: 'Neigungssensor offline', noTilt: 'Kein Neigungssensor zugewiesen. Das geht im Karten-Editor unter „Ausrichten“.', tiltOffSub: 'Ohne aktuelle Werte zeigt die Karte keine Keile an.',
    noseHigh: 'Bug hoch', noseLow: 'Bug tief', frontHigh: 'vorn hoch', frontLow: 'vorn tief', rightHigh: 'rechts hoch', leftHigh: 'links hoch', flat: 'waagerecht',
    bubble: 'Wasserwaage', plan: 'Keilplan', front: 'vorn', left: 'links', right: 'rechts',
    wedgeL1: 'Keil unter das linke Rad', wedgeR1: 'Keil unter das rechte Rad', wedgeL2: 'Keile unter beide linken Räder', wedgeR2: 'Keile unter beide rechten Räder',
    noseUp: 'Bug mit dem Bugrad anheben', noseDown: 'Bug mit dem Bugrad absenken', orderHint: 'Erst den Keil legen, der Wert rechnet sich dann neu.',
    fl: 'Vorn links', fr: 'Vorn rechts', rl: 'Hinten links', rr: 'Hinten rechts', stays: 'bleibt am Boden', stepNo: 'Stufe',
    jacks: 'Stützen erst zum Schluss absenken.', dir: 'Links und rechts gelten in Fahrtrichtung.', over: 'Mehr als dein höchster Keil', overHint: 'Anderen Stellplatz suchen.',
    dTrack: 'Spurbreite', dBase: 'Achse bis Bugrad', dBaseT: 'Achsmitte bis Bugrad', dWheel: 'Radstand', defaults: 'Standardwerte, bitte nachmessen',
    partial: 'Nur eine Neigungsachse zugewiesen.', empty: 'Noch keine Entität zugewiesen. Das geht im Karten-Editor.',
    tl: 'Längs', ts: 'Seitlich',
    viaSolar: 'über Solar', viaCharger: 'über Ladegerät', viaBoth: 'über Solar und Ladegerät', srcUnknown: 'Quelle unbekannt', chCharging: 'lädt', chOnIdle: 'an, lädt nicht', chPowerOff: 'an, Leistung offline',
    sideView: 'Seitenansicht',
    tempOut: 'Außen', tempFreezer: 'Gefrierfach', humIn: 'Luftfeuchte', humHigh: 'zu feucht', airOut: 'lüften', frost: 'Frostgefahr',
    clSet: 'Soll {}', clA_heating: 'heizt', clA_preheating: 'heizt vor', clA_cooling: 'kühlt', clA_drying: 'entfeuchtet', clA_fan: 'lüftet', clA_defrosting: 'taut ab', clA_idle: 'Ruhe',
    clM_heat: 'Heizen', clM_cool: 'Kühlen', clM_heat_cool: 'Heizen/Kühlen', clM_auto: 'Automatik', clM_dry: 'Entfeuchten', clM_fan_only: 'Lüfter',
    tooWarm: 'zu warm', today: 'heute {}', tooLow: 'zu niedrig', tooHigh: 'zu hoch', below: 'unter {}', above: 'über {}',
    dpReady: 'Alle Punkte erledigt', dpOpen1: 'Noch 1 Punkt offen', dpOpen: 'Noch {} Punkte offen', dpCount: '{} von {n} erledigt',
    dpAuto: 'Von der Karte geprüft', dpHand: 'Selbst abhaken', dpSelf: 'bitte selbst prüfen', dpReset: 'Haken zurücksetzen',
    dpNote: 'Haken gelten 12 Stunden und nur auf diesem Gerät. Die Liste ersetzt nicht den Rundgang ums Fahrzeug.',
    dpEmpty: 'Noch keine Punkte ausgewählt. Das geht im Karten-Editor unter „Abfahrtskontrolle“.',
    dpS_lockers: 'Schränke und Kühlschrank verriegelt', dpS_windows: 'Fenster und Dachluken zu', dpS_roof: 'Aufstelldach verriegelt', dpS_gas: 'Gasflasche zu',
    dpS_shore: 'Landstrom abgesteckt', dpS_awning: 'Vorzelt oder Markise eingepackt', dpS_step: 'Trittstufe eingefahren', dpS_steadies: 'Stützen hochgedreht',
    dpS_chocks: 'Keile weggeräumt', dpS_jockey: 'Bugrad oben und fest', dpS_hitch: 'Kupplung eingerastet, Abreißseil dran',
    dpS_plug: 'Stecker zum Auto dran, Lichter geprüft', dpS_handbrake: 'Handbremse gelöst',
    chkSensor: 'Sensor prüfen', badPower: 'Leistungssensor liefert {} statt W', badShort: '{} statt W', badEnergy: 'Ertragssensor liefert {} statt kWh',
    runLeft: 'reicht ca. {}', runFull: 'voll in ca. {}', uMin: 'Min.', uH: 'Std.', uDays: 'Tage', over30: 'über 30 Tage',
    ed_name: 'Name', ed_vehicle: 'Fahrzeugtyp', ed_outline: 'Umriss', ed_offline: 'Zugewiesen, aber offline', ed_language: 'Sprache',
    ed_order_title: 'Reihenfolge der Schalter', ed_order_hint: 'Mit den Pfeilen verschieben. In dieser Reihenfolge stehen sie auf der Karte.', ed_up: 'Nach oben', ed_down: 'Nach unten',
    ed_show: 'Anzeige', ed_show_all: 'Alle Ansichten (umschaltbar)', ed_show_overview: 'Nur Übersicht', ed_show_leveling: 'Nur Ausrichten', ed_show_departure: 'Nur Abfahrt',
    ed_show_help: 'Für getrennte Karten: die Karte mehrmals anlegen, zum Beispiel eine mit „Nur Übersicht“ und eine mit „Nur Ausrichten“.',
    ed_layout: 'Anordnung', ed_layout_auto: 'Automatisch (Querformat: nebeneinander)', ed_layout_wide: 'Immer nebeneinander', ed_layout_stacked: 'Immer untereinander',
    ed_layout_help: 'Nebeneinander heißt: links das Fahrzeug, rechts die Kacheln. Dafür muss die Karte breit genug sein, am besten in einer Ansicht vom Typ „Panel (eine Karte)“.',
    ed_g_departure: 'Abfahrtskontrolle', ed_dp_on: 'Abfahrtskontrolle anzeigen', ed_dp_on_help: 'Eigene Ansicht „Abfahrt“ mit allem, was vor dem Losfahren zu prüfen ist. Sie zeigt nur an und schaltet nichts.',
    ed_dp_standard: 'Punkte zum Abhaken', ed_dp_standard_help: 'Diese Punkte hakst du selbst ab.',
    ed_dp_auto: 'Pumpe, Licht und Ladegerät mitprüfen', ed_dp_auto_help: 'Nimmt die Geräte, die der Karte schon zugewiesen sind. Sie gelten als erledigt, wenn sie aus sind.',
    ed_dp: 'Eigener Punkt', ed_dp_name: 'Text', ed_dp_entity: 'Sensor (optional)', ed_dp_state: 'erledigt bei Zustand', ed_dp_min: 'erledigt ab', ed_dp_max: 'erledigt bis',
    ed_dp1_name_help: 'Zum Beispiel „Fahrräder gesichert“. Ohne Sensor hakst du den Punkt selbst ab.',
    ed_dp1_help: 'Mit Sensor prüft die Karte den Punkt. Kontakte gelten als erledigt, wenn sie zu sind, Schalter und Lichter, wenn sie aus sind.',
    ed_dp_state_help: 'Nur nötig, wenn etwas anderes als zu oder aus gelten soll. Zum Beispiel on oder der Text, den Home Assistant anzeigt.',
    ed_order_dp_title: 'Reihenfolge der eigenen Punkte',
    ed_offline_grey: 'Grau mit „offline“ anzeigen', ed_offline_hide: 'Ausblenden', ed_lang_auto: 'Wie Home Assistant',
    ed_battery: 'Batterie: Ladestand', ed_battery_power: 'Batterie: Leistung (BMS)', ed_solar: 'Solarleistung', ed_solar2: 'Solarleistung: zweite Quelle', ed_charger: 'Ladegerät: Schalter',
    ed_charger_power: 'Ladegerät: Leistung (Zwischenstecker)', ed_charger_min_power: 'Ladegerät lädt ab (W)', ed_charger_toggle: 'Ladegerät in der Karte schaltbar',
    ed_fresh: 'Frischwasser', ed_grey: 'Grauwasser', ed_gas: 'Gas', ed_gas_availability: 'Gas: Verfügbarkeit prüfen über',
    ed_gas2: 'Gas: zweite Flasche', ed_gas2_availability: 'Gas 2: Verfügbarkeit prüfen über',
    ed_g_names: 'Namen der Kacheln', ed_names_help: 'Eigene Beschriftung, in jeder Sprache. Leer lassen für den Standardnamen.',
    ed_temp_inside: 'Temperatur innen', ed_temp_fridge: 'Temperatur Kühlschrank', ed_pump: 'Wasserpumpe oder Wasserhähne', ed_pump_name: 'Name für den Wasserschalter',
    ed_light_inside: 'Licht innen', ed_light_outside: 'Licht außen', ed_pitch: 'Neigung längs', ed_roll: 'Neigung seitlich',
    ed_track: 'Spurbreite (cm)', ed_base_caravan: 'Abstand Achse bis Bugrad (cm)', ed_base_tandem: 'Achsmitte bis Bugrad (cm)', ed_base_wheels: 'Radstand (cm)',
    ed_max_wedge: 'Höchster Keil (cm)', ed_steps: 'Keilstufen (cm), zum Beispiel 3, 6, 9', ed_tolerance: 'Toleranz (Grad)',
    ed_invert_pitch: 'Längsneigung umkehren', ed_invert_roll: 'Seitliche Neigung umkehren', ed_swap_axes: 'Achsen tauschen',
    ed_g_vehicle: 'Fahrzeug', ed_g_energy: 'Energie', ed_g_water: 'Wasser und Gas', ed_g_climate: 'Klima', ed_g_switches: 'Schalter und Licht', ed_g_level: 'Ausrichten',
    ed_default_is: 'Standard für diesen Umriss:', ed_gas_help: 'Ein Sensor, der offline geht, wenn die Gasmessung ausfällt. Dann zeigt die Karte „offline“ statt 0 %.',
    ed_charger_help: 'Standardmäßig nur Anzeige, damit die Karte deinen Automationen nicht in die Quere kommt.',
    ed_zero_title: 'Nullpunkt', ed_zero: 'Aktuelle Neigung als Nullpunkt übernehmen', ed_zero_reset: 'Nullpunkt zurücksetzen',
    ed_zero_hint: 'Nur nutzen, wenn das Fahrzeug nachweislich waagerecht steht, zum Beispiel mit einer Wasserwaage geprüft.',
    ed_zero_now: 'Aktuell gemessen', ed_zero_set: 'Gespeicherter Nullpunkt', ed_zero_none: 'Kein Neigungssensor zugewiesen oder offline.',
    ed_no_form: 'Der Editor von Home Assistant konnte nicht geladen werden. Die Karte lässt sich weiter per YAML einstellen.',
    ed_temp_outside: 'Temperatur außen', ed_temp_freezer: 'Temperatur Gefrierfach', ed_humidity_inside: 'Luftfeuchte innen',
    ed_humidity_max: 'Hinweis „zu feucht“ ab (%)', ed_frost_warning: 'Frostwarnung für die Tanks', ed_frost_temp: 'Frostwarnung unter (°C)',
    ed_frost_help: 'Warnt, wenn Wasser im Tank ist und es zu kalt wird. Für Tanks im Aufbau zählt die Innentemperatur, für Tanks unter dem Boden die Außentemperatur.',
    ed_battery_capacity: 'Batterie: Kapazität (Ah)', ed_battery_voltage: 'Batterie: Nennspannung (V)',
    ed_capacity_help: 'Für die Restlaufzeit, geschätzt aus Ladestand, Leistung und Kapazität. Leer lassen, um sie nicht anzuzeigen.',
    ed_g_extra: 'Weitere Schalter', ed_sw: 'Schalter', ed_sw_name: 'Name', ed_sw_icon: 'Symbol', ed_sw_min: 'warnen unter', ed_sw_max: 'warnen über',
    ed_cl: 'Heizung oder Klimagerät', ed_order_cl_title: 'Reihenfolge der Heizungen und Klimageräte',
    ed_cl_help: 'Zum Beispiel Heizung, Warmwasser oder Klimaanlage. Die Kachel zeigt Ist und Soll, Antippen öffnet den Dialog von Home Assistant. Die Karte selbst schaltet das Gerät nicht.',
    ed_g_sensors: 'Weitere Sensoren', ed_sn: 'Sensor', ed_order_sn_title: 'Reihenfolge der Sensoren',
    ed_sn_help: 'Zum Beispiel Starterbatterie, zweiter Tank oder Türkontakt. Ohne Namen und Symbol gelten die aus Home Assistant.',
    ed_sn_min_help: 'In der Einheit des Sensors. Leer lassen für keine Warnung.',
    ed_power_help: 'Aktuelle Leistung in W oder kW, Strom in A geht auch. Positiv beim Laden, negativ beim Entladen. Kein Energiezähler in kWh.',
    ed_solar_energy: 'Solarertrag heute', ed_solar2_energy: 'Solarertrag heute: zweite Quelle',
    ed_energy_help: 'Energiezähler in kWh oder Wh, der jeden Tag bei 0 beginnt. Bei zwei Quellen zeigt die Karte die Summe.',
    ed_fridge_max: 'Kühlschrank: Hinweis „zu warm“ über (°C)', ed_freezer_max: 'Gefrierfach: Hinweis „zu warm“ über (°C)',
    ed_fridge_help: 'Zum Beispiel 8 °C, beim Gefrierfach −12 °C. Leer lassen für keinen Hinweis, etwa wenn der Kühlschrank oft aus ist.',
    ed_sw_help: 'Zum Beispiel Kühlschrank, Heizung oder Boiler. Ohne Namen zeigt die Karte den Namen aus Home Assistant.',
    alarm: 'Alarmanlage', alArmed: 'Scharf', alS_disarmed: 'Unscharf', alS_arming: 'Wird scharf geschaltet', alS_pending: 'Eingangsverzögerung',
    alS_triggered: 'Alarm ausgelöst', alS_disarming: 'Wird unscharf geschaltet',
    alM_away: 'Abwesend', alM_night: 'Nacht', alM_home: 'Zuhause', alM_vacation: 'Urlaub', alM_custom_bypass: 'Eigener Modus',
    alDisarm: 'Unscharf', alHold: 'gedrückt halten', alCode: 'Code', alLeft: 'noch {}', alBy: 'von {}', alBypass: 'überbrückt: {}',
    alFailed: 'Nicht scharf geschaltet', alCause: 'ausgelöst durch {}', alOpen: 'offen', alUnav: 'nicht erreichbar', alForce: 'Trotzdem scharf', alErr: 'Hat nicht geklappt',
    ed_g_alarm: 'Alarmanlage', ed_alarm: 'Alarmanlage', ed_alarm_controls: 'Bedienung auf der Karte',
    ed_alarm_help: 'Eine alarm_control_panel-Entität, zum Beispiel von Alarmo. Unscharf schalten ohne Code geht nur durch Gedrückthalten. Den Code speichert die Karte nicht.',
    ed_solar2_help: 'Zum Beispiel ein zweiter Laderegler für eine Solartasche. Die Kachel zeigt dann die Summe und beide Werte, die Summe zählt für die Ladequelle.',
  },
  en: {
    overview: 'Overview', level: 'Levelling', dep: 'Departure', battery: 'Battery', power: 'Power', solar: 'Solar', fresh: 'Fresh water', grey: 'Grey water', gas: 'Gas',
    tempIn: 'Inside', tempFridge: 'Fridge', pump: 'Water pump', lightIn: 'Inside light', lightOut: 'Outside light', charger: 'Charger',
    offline: 'offline', on: 'on', off: 'off', charging: 'charging', discharging: 'discharging', idle: 'idle', tankLow: 'Tank almost empty',
    shortFresh: 'Fresh', shortGrey: 'Grey', approx: 'Generic outline, approximation', exag: 'tilt exaggerated', side: 'side', long: 'length',
    levelOk: 'Vehicle is level', notLevel: 'Not level yet', pillOk: 'Level', pillNo: 'Not level',
    tiltOff: 'Tilt sensor offline', noTilt: 'No tilt sensor assigned yet. You can do that in the card editor under “Levelling”.', tiltOffSub: 'Without current values the card shows no chocks.',
    noseHigh: 'nose high', noseLow: 'nose low', frontHigh: 'front high', frontLow: 'front low', rightHigh: 'right high', leftHigh: 'left high', flat: 'level',
    bubble: 'Spirit level', plan: 'Chock plan', front: 'front', left: 'left', right: 'right',
    wedgeL1: 'Chock under the left wheel', wedgeR1: 'Chock under the right wheel', wedgeL2: 'Chocks under both left wheels', wedgeR2: 'Chocks under both right wheels',
    noseUp: 'Raise the nose with the jockey wheel', noseDown: 'Lower the nose with the jockey wheel', orderHint: 'Place the chock first, the value then updates.',
    fl: 'Front left', fr: 'Front right', rl: 'Rear left', rr: 'Rear right', stays: 'stays on the ground', stepNo: 'Step',
    jacks: 'Lower the steadies last.', dir: 'Left and right are in driving direction.', over: 'More than your highest chock', overHint: 'Look for another pitch.',
    dTrack: 'Track width', dBase: 'Axle to jockey wheel', dBaseT: 'Axle centre to jockey wheel', dWheel: 'Wheelbase', defaults: 'default values, please measure',
    partial: 'Only one tilt axis assigned.', empty: 'No entity assigned yet. You can do that in the card editor.',
    tl: 'Length', ts: 'Side',
    viaSolar: 'from solar', viaCharger: 'from charger', viaBoth: 'from solar and charger', srcUnknown: 'source unknown', chCharging: 'charging', chOnIdle: 'on, not charging', chPowerOff: 'on, power offline',
    sideView: 'Side view',
    tempOut: 'Outside', tempFreezer: 'Freezer', humIn: 'Humidity', humHigh: 'too humid', airOut: 'ventilate', frost: 'Frost risk',
    clSet: 'Target {}', clA_heating: 'heating', clA_preheating: 'preheating', clA_cooling: 'cooling', clA_drying: 'drying', clA_fan: 'fan running', clA_defrosting: 'defrosting', clA_idle: 'idle',
    clM_heat: 'Heat', clM_cool: 'Cool', clM_heat_cool: 'Heat/cool', clM_auto: 'Auto', clM_dry: 'Dry', clM_fan_only: 'Fan only',
    tooWarm: 'too warm', today: 'today {}', tooLow: 'too low', tooHigh: 'too high', below: 'below {}', above: 'above {}',
    dpReady: 'All points done', dpOpen1: '1 point still open', dpOpen: '{} points still open', dpCount: '{} of {n} done',
    dpAuto: 'Checked by the card', dpHand: 'Tick off yourself', dpSelf: 'please check yourself', dpReset: 'Reset ticks',
    dpNote: 'Ticks last 12 hours and only on this device. The list does not replace the walk around the vehicle.',
    dpEmpty: 'No points selected yet. You can do that in the card editor under “Departure check”.',
    dpS_lockers: 'Cupboards and fridge locked', dpS_windows: 'Windows and roof hatches closed', dpS_roof: 'Pop-up roof locked', dpS_gas: 'Gas bottle closed',
    dpS_shore: 'Shore power unplugged', dpS_awning: 'Awning packed away', dpS_step: 'Entrance step retracted', dpS_steadies: 'Steadies wound up',
    dpS_chocks: 'Chocks removed', dpS_jockey: 'Jockey wheel up and locked', dpS_hitch: 'Hitch locked, breakaway cable attached',
    dpS_plug: 'Plug to the car connected, lights checked', dpS_handbrake: 'Handbrake released',
    chkSensor: 'check sensor', badPower: 'power sensor reports {} instead of W', badShort: '{} instead of W', badEnergy: 'yield sensor reports {} instead of kWh',
    runLeft: 'lasts approx. {}', runFull: 'full in approx. {}', uMin: 'min', uH: 'h', uDays: 'days', over30: 'over 30 days',
    ed_name: 'Name', ed_vehicle: 'Vehicle type', ed_outline: 'Outline', ed_offline: 'Assigned but offline', ed_language: 'Language',
    ed_order_title: 'Order of your switches', ed_order_hint: 'Move them with the arrows. The card shows them in this order.', ed_up: 'Move up', ed_down: 'Move down',
    ed_show: 'Show', ed_show_all: 'All views (switchable)', ed_show_overview: 'Overview only', ed_show_leveling: 'Levelling only', ed_show_departure: 'Departure only',
    ed_show_help: 'For separate cards, add the card several times, for example one with “Overview only” and one with “Levelling only”.',
    ed_layout: 'Arrangement', ed_layout_auto: 'Automatic (landscape: side by side)', ed_layout_wide: 'Always side by side', ed_layout_stacked: 'Always stacked',
    ed_layout_help: 'Side by side means the vehicle on the left and the tiles on the right. The card has to be wide enough for that, ideally in a view of the type “Panel (single card)”.',
    ed_g_departure: 'Departure check', ed_dp_on: 'Show the departure check', ed_dp_on_help: 'A view of its own with everything to check before you drive off. It only displays and never switches anything.',
    ed_dp_standard: 'Points to tick off', ed_dp_standard_help: 'You tick these points off yourself.',
    ed_dp_auto: 'Also check pump, lights and charger', ed_dp_auto_help: 'Uses the devices already assigned to the card. They count as done when they are off.',
    ed_dp: 'Your point', ed_dp_name: 'Text', ed_dp_entity: 'Sensor (optional)', ed_dp_state: 'done in state', ed_dp_min: 'done from', ed_dp_max: 'done up to',
    ed_dp1_name_help: 'For example “Bikes secured”. Without a sensor you tick the point off yourself.',
    ed_dp1_help: 'With a sensor the card checks the point. Contacts count as done when closed, switches and lights when off.',
    ed_dp_state_help: 'Only needed if something other than closed or off should count. For example on, or the text Home Assistant shows.',
    ed_order_dp_title: 'Order of your points',
    ed_offline_grey: 'Show grey with “offline”', ed_offline_hide: 'Hide', ed_lang_auto: 'Like Home Assistant',
    ed_battery: 'Battery: state of charge', ed_battery_power: 'Battery: power (BMS)', ed_solar: 'Solar power', ed_solar2: 'Solar power: second source', ed_charger: 'Charger: switch',
    ed_charger_power: 'Charger: power (smart plug)', ed_charger_min_power: 'Charger counts as charging from (W)', ed_charger_toggle: 'Charger can be switched in the card',
    ed_fresh: 'Fresh water', ed_grey: 'Grey water', ed_gas: 'Gas', ed_gas_availability: 'Gas: check availability via',
    ed_gas2: 'Gas: second bottle', ed_gas2_availability: 'Gas 2: check availability via',
    ed_g_names: 'Tile names', ed_names_help: 'Your own label, in any language. Leave empty for the default name.',
    ed_temp_inside: 'Inside temperature', ed_temp_fridge: 'Fridge temperature', ed_pump: 'Water pump or taps', ed_pump_name: 'Name of the water switch',
    ed_light_inside: 'Inside light', ed_light_outside: 'Outside light', ed_pitch: 'Tilt, length', ed_roll: 'Tilt, side',
    ed_track: 'Track width (cm)', ed_base_caravan: 'Axle to jockey wheel (cm)', ed_base_tandem: 'Axle centre to jockey wheel (cm)', ed_base_wheels: 'Wheelbase (cm)',
    ed_max_wedge: 'Highest chock (cm)', ed_steps: 'Chock steps (cm), for example 3, 6, 9', ed_tolerance: 'Tolerance (degrees)',
    ed_invert_pitch: 'Invert length tilt', ed_invert_roll: 'Invert side tilt', ed_swap_axes: 'Swap axes',
    ed_g_vehicle: 'Vehicle', ed_g_energy: 'Energy', ed_g_water: 'Water and gas', ed_g_climate: 'Climate', ed_g_switches: 'Switches and lights', ed_g_level: 'Levelling',
    ed_default_is: 'Default for this outline:', ed_gas_help: 'A sensor that goes offline when the gas reading fails. The card then shows “offline” instead of 0 %.',
    ed_charger_help: 'Display only by default, so the card does not interfere with your automations.',
    ed_zero_title: 'Zero point', ed_zero: 'Use current tilt as zero point', ed_zero_reset: 'Reset zero point',
    ed_zero_hint: 'Only use this when the vehicle is verifiably level, for example checked with a spirit level.',
    ed_zero_now: 'Currently measured', ed_zero_set: 'Saved zero point', ed_zero_none: 'No tilt sensor assigned or offline.',
    ed_no_form: 'The Home Assistant editor could not be loaded. The card can still be configured in YAML.',
    ed_temp_outside: 'Outside temperature', ed_temp_freezer: 'Freezer temperature', ed_humidity_inside: 'Inside humidity',
    ed_humidity_max: 'Show “too humid” from (%)', ed_frost_warning: 'Frost warning for the tanks', ed_frost_temp: 'Frost warning below (°C)',
    ed_frost_help: 'Warns when there is water in a tank and it gets too cold. Tanks inside the body use the inside temperature, underfloor tanks the outside temperature.',
    ed_battery_capacity: 'Battery: capacity (Ah)', ed_battery_voltage: 'Battery: nominal voltage (V)',
    ed_capacity_help: 'For the remaining time, estimated from charge, power and capacity. Leave empty to hide it.',
    ed_g_extra: 'More switches', ed_sw: 'Switch', ed_sw_name: 'Name', ed_sw_icon: 'Icon', ed_sw_min: 'warn below', ed_sw_max: 'warn above',
    ed_cl: 'Heater or air conditioner', ed_order_cl_title: 'Order of your heaters and air conditioners',
    ed_cl_help: 'For example heating, hot water or air conditioning. The tile shows the current and target temperature, tapping it opens the Home Assistant dialog. The card itself does not switch the device.',
    ed_g_sensors: 'More sensors', ed_sn: 'Sensor', ed_order_sn_title: 'Order of your sensors',
    ed_sn_help: 'For example starter battery, second tank or door contact. Without a name and icon the card uses those from Home Assistant.',
    ed_sn_min_help: 'In the unit of the sensor. Leave empty for no warning.',
    ed_power_help: 'Current power in W or kW, a current in A also works. Positive while charging, negative while discharging. Not an energy counter in kWh.',
    ed_solar_energy: 'Solar yield today', ed_solar2_energy: 'Solar yield today: second source',
    ed_energy_help: 'Energy counter in kWh or Wh that starts at 0 every day. With two sources the card shows the total.',
    ed_fridge_max: 'Fridge: show “too warm” above (°C)', ed_freezer_max: 'Freezer: show “too warm” above (°C)',
    ed_fridge_help: 'For example 8 °C, for the freezer −12 °C. Leave empty for no hint, for example if the fridge is often off.',
    ed_sw_help: 'For example fridge, heater or boiler. Without a name the card shows the name from Home Assistant.',
    alarm: 'Alarm system', alArmed: 'Armed', alS_disarmed: 'Disarmed', alS_arming: 'Arming', alS_pending: 'Entry delay',
    alS_triggered: 'Alarm triggered', alS_disarming: 'Disarming',
    alM_away: 'Away', alM_night: 'Night', alM_home: 'Home', alM_vacation: 'Vacation', alM_custom_bypass: 'Custom',
    alDisarm: 'Disarm', alHold: 'press and hold', alCode: 'Code', alLeft: '{} left', alBy: 'by {}', alBypass: 'bypassed: {}',
    alFailed: 'Not armed', alCause: 'triggered by {}', alOpen: 'open', alUnav: 'unavailable', alForce: 'Arm anyway', alErr: 'Did not work',
    ed_g_alarm: 'Alarm system', ed_alarm: 'Alarm system', ed_alarm_controls: 'Controls on the card',
    ed_alarm_help: 'An alarm_control_panel entity, for example from Alarmo. Disarming without a code needs press and hold. The card never stores the code.',
    ed_solar2_help: 'For example a second charge controller for a solar bag. The tile then shows the total and both values, and the total counts for the charge source.',
  },
};

function langOf(hass, cfg) {
  const l = cfg && cfg.language && cfg.language !== 'auto' ? cfg.language
    : (hass && hass.locale && hass.locale.language) || (hass && hass.language) || 'en';
  return String(l).toLowerCase().startsWith('de') ? 'de' : 'en';
}

// ---- vehicles.js ----
const CAR_COMMON={type:'caravan',bottom:250,wheel:{xs:[340],r:28},pivot:340,ext:[58,770],
  door:{x:170,y:84,w:56,h:160,r:10,win:{x:178,y:98,w:40,h:50,r:7}},
  tow:{from:584,hitch:752,jockey:700,y:246,beam:'M580 242 L754 244 L754 251 L580 253 Z',cover:'M584 248 L584 226 C584 216 594 212 606 212 L648 214 C668 216 684 230 690 248 Z'},
  steadies:[76,548],hatches:[{x:96,y:178,w:40,h:30,r:5}],filler:{x:524,y:198},
  cut:[{x:236,y:176,w:292,h:70,r:10},{x:536,y:176,w:46,h:70,r:8}],wheelhouse:[{x:300,y:204,w:80,h:36}],
  bat:{x:242,y:198,w:56,h:38},fresh:{x:388,y:192,w:132,h:46},gas:{x:545,y:184,w:28,h:56},
  inlet:{x:148,y:204},cable:'M148 211 C146 246 112 270 66 286',cflow:'M148 211 L148 247 L268 247 L268 236',
  lamp:{x:238,y:88},tail:{x:58,y:192,w:5,h:34}};
const FRONT='L632 242 L664 244 C670 244 674 239 674 232 L674 214 C674 206 672 201 668 198 L656 192 C644 188 634 184 626 180';
const CAB={win:'M528 110 L566 110 L608 166 L528 166 Z',seam:'M522 96 L522 242 M622 184 L616 216',
  mirror:'M616 146 L630 144 L634 168 L624 170 L621 178 L616 178 L618 170 Z',headPath:'M654 198 L672 202 L672 212 L650 209 Z',
  bumper:'M630 228 L674 228 L674 236 C674 242 670 246 662 246 L630 246 Z',ind:{x:640,y:206}};
const MH_COMMON={type:'motorhome',bottom:242,wheel:{xs:[240,600],r:31},pivot:420,ext:[40,676],flare:600,
  windows:[{x:62,y:88,w:70,h:50,r:7},{x:160,y:86,w:80,h:52,r:7},{x:344,y:84,w:96,h:56,r:7}],
  door:{x:452,y:74,w:54,h:164,r:8,win:{x:460,y:88,w:38,h:46,r:6}},
  skirt:'M0 210 L522 210 L522 270 L0 270 Z',accent:'M40 208 L522 208',
  hatches:[{x:50,y:152,w:92,h:80,r:6,lock:true}],
  cut:[{x:150,y:166,w:48,h:72,r:8},{x:286,y:166,w:156,h:72,r:10}],
  bat:{x:294,y:194,w:56,h:38},fresh:{x:358,y:186,w:78,h:46},grey:{x:300,y:244,w:120,h:22,under:true},gas:{x:159,y:176,w:28,h:56},
  inlet:{x:214,y:180},cable:'M214 187 C214 228 206 262 196 286',cflow:'M221 180 L322 180 L322 194',
  lamp:{x:516,y:78},tail:{x:40,y:160,w:5,h:46},skylights:[{x:100,w:40},{x:372,w:44}],solar:{x:170,w:180,y:30}};
const VAN_COMMON={type:'van',bottom:242,wheel:{xs:[237,600],r:31},pivot:418,ext:[112,676],flare:600,
  cab:CAB,rocker:'M112 236 L640 236 L640 262 L112 262 Z',
  rearBumper:'M112 226 L138 226 L138 246 L124 246 C117 246 112 241 112 234 Z',
  cut:[{x:126,y:164,w:56,h:76,r:8},{x:282,y:164,w:130,h:76,r:10}],
  bat:{x:288,y:196,w:54,h:38},fresh:{x:348,y:188,w:58,h:46},grey:{x:290,y:248,w:110,h:20,under:true},gas:{x:140,y:178,w:28,h:56},
  inlet:{x:212,y:180},cable:'M212 187 C212 228 204 262 194 286',cflow:'M219 180 L315 180 L315 196',
  tail:{x:112,y:194,w:5,h:30}};
const V={
 caravan_round:{...CAR_COMMON,name:{de:'Abgerundet',en:'Rounded'},vb:[30,-4,792],roofY:56,
  body:'M74 250 L566 250 C578 250 586 244 588 232 L592 196 C596 150 576 96 528 70 C500 58 470 56 440 56 L120 56 C84 56 62 70 60 104 L58 232 C58 244 64 250 74 250 Z',
  skirt:'M0 214 L470 214 C520 214 558 204 600 178 L600 270 L0 270 Z',accent:'M58 212 L468 212 C518 212 556 202 598 176',rail:'M92 70 L500 70',
  windows:[{x:80,y:110,w:68,h:50,r:8},{x:284,y:108,w:118,h:56,r:9},{x:426,y:106,w:80,h:56,r:9}],
  seams:'M498 61 C546 73 578 110 585 160 L588 212',
  skylights:[{x:430,w:44},{x:106,w:30}],solar:{x:160,w:180,y:56},flow:'M268 56 L268 198',marker:{x:587,y:202}},
 caravan_box:{...CAR_COMMON,name:{de:'Kantig',en:'Angular'},vb:[30,-2,792],roofY:58,
  body:'M70 250 L578 250 Q588 250 589 240 L592 84 Q592 58 566 58 L82 58 Q58 58 58 82 L58 240 Q58 250 70 250 Z',
  skirt:'M0 214 L600 214 L600 270 L0 270 Z',accent:'M58 212 L592 212',rail:'M84 72 L566 72',
  windows:[{x:80,y:110,w:68,h:50,r:4},{x:284,y:108,w:118,h:54,r:4},{x:426,y:106,w:112,h:56,r:4}],
  door:{x:170,y:84,w:56,h:160,r:5,win:{x:178,y:98,w:40,h:50,r:4}},
  frontWin:'M572 92 L588 92 L589 156 L572 156 Z',
  skylights:[{x:452,w:44},{x:106,w:30}],solar:{x:160,w:180,y:58},flow:'M268 58 L268 198',marker:{x:586,y:202}},
 caravan_tandem:{...CAR_COMMON,axles:2,name:{de:'Tandemachse',en:'Twin axle'},vb:[14,-4,808],roofY:56,pivot:396,ext:[40,788],
  body:'M56 250 L622 250 C634 250 642 244 644 232 L648 196 C652 150 632 96 584 70 C556 58 526 56 496 56 L102 56 C66 56 44 70 42 104 L40 232 C40 244 46 250 56 250 Z',
  skirt:'M0 214 L526 214 C576 214 614 204 656 178 L656 270 L0 270 Z',accent:'M40 212 L524 212 C574 212 612 202 654 176',rail:'M74 70 L556 70',
  windows:[{x:62,y:110,w:68,h:50,r:8},{x:282,y:108,w:136,h:56,r:9},{x:446,y:106,w:104,h:56,r:9}],
  door:{x:152,y:84,w:56,h:160,r:10,win:{x:160,y:98,w:40,h:50,r:7}},
  seams:'M554 61 C602 73 634 110 641 160 L644 212',
  wheel:{xs:[360,432],r:27},
  tow:{from:640,hitch:768,jockey:720,y:246,beam:'M636 242 L770 244 L770 251 L636 253 Z',cover:'M640 248 L640 226 C640 216 650 212 662 212 L704 214 C724 216 740 230 746 248 Z'},
  steadies:[58,604],hatches:[{x:76,y:178,w:40,h:30,r:5}],filler:{x:578,y:198},
  cut:[{x:220,y:176,w:362,h:70,r:10},{x:592,y:176,w:46,h:70,r:8}],wheelhouse:[{x:322,y:204,w:148,h:36}],
  bat:{x:228,y:198,w:56,h:38},fresh:{x:478,y:192,w:98,h:46},gas:{x:601,y:184,w:28,h:56},
  skylights:[{x:470,w:44},{x:88,w:30}],solar:{x:150,w:190,y:56},flow:'M254 56 L254 198',
  inlet:{x:134,y:204},cable:'M134 211 C132 246 98 270 52 286',cflow:'M134 211 L134 247 L254 247 L254 236',
  lamp:{x:220,y:88},tail:{x:40,y:192,w:5,h:34},marker:{x:643,y:202}},
 mh_semi:{...MH_COMMON,name:{de:'Teilintegriert',en:'Semi-integrated'},vb:[20,-26,694],roofY:30,
  body:'M56 242 '+FRONT+' L566 100 C560 93 552 90 542 90 C516 89 500 56 468 38 C456 32 446 30 432 30 L72 30 C52 30 40 42 40 62 L40 226 C40 236 46 242 56 242 Z',
  rail:'M60 44 L440 44',cab:CAB,flow:'M322 30 L322 194'},
 mh_alcove:{...MH_COMMON,name:{de:'Alkoven',en:'Alcove'},vb:[20,-34,694],roofY:22,
  body:'M56 242 '+FRONT+' L570 104 L622 102 C640 102 650 92 650 76 L646 44 C644 28 628 22 606 22 L72 22 C52 22 40 34 40 54 L40 226 C40 236 46 242 56 242 Z',
  rail:'M60 36 L600 36',windows:[...MH_COMMON.windows,{x:556,y:40,w:58,h:30,r:8}],
  cab:{...CAB,win:'M528 114 L570 114 L608 166 L528 166 Z',seam:'M522 104 L522 242 M622 184 L616 216'},
  solar:{x:170,w:180,y:22},flow:'M322 22 L322 194'},
 mh_integrated:{...MH_COMMON,name:{de:'Integriert',en:'Integrated'},vb:[20,-26,712],roofY:30,ext:[40,692],flare:null,
  body:'M56 242 L668 244 C682 244 690 236 690 224 L692 192 C692 168 684 140 666 112 L622 50 C612 38 598 30 580 30 L72 30 C52 30 40 42 40 62 L40 226 C40 236 46 242 56 242 Z',
  skirt:'M0 210 L700 210 L700 270 L0 270 Z',accent:'M40 208 L692 208',rail:'M60 44 L560 44',
  cab:{win:'M528 88 L600 88 C616 108 632 132 642 160 L528 164 Z',wind:'M614 52 C634 74 664 116 676 156 L654 160 C642 120 620 86 598 60 Z',seam:'M522 84 L522 206',
   mirror:'M672 92 L682 90 L686 116 L676 118 Z',head:{x:676,y:194,w:14,h:12},bumper:'M640 224 L690 224 L690 236 C690 244 684 248 676 248 L640 248 Z'},
  flow:'M322 30 L322 194'},
 van_high:{...VAN_COMMON,name:{de:'Hochdach',en:'High roof'},vb:[92,-6,694],roofY:52,
  body:'M126 242 '+FRONT+' L566 100 C559 91 550 86 542 80 C532 64 520 56 502 54 L126 52 C116 52 112 58 112 68 L112 228 C112 236 118 242 126 242 Z',
  windows:[{x:126,y:96,w:72,h:48,r:6}],door:{x:418,y:92,w:104,h:150,r:4,win:{x:428,y:100,w:84,h:50,r:6},slide:true},
  rail:'M240 148 L418 148',seams:'M118 70 L118 226',
  skylights:[{x:150,w:36},{x:396,w:40}],solar:{x:200,w:180,y:52},flow:'M315 52 L315 196',lamp:{x:470,y:86}},
 van_popup:{...VAN_COMMON,name:{de:'Aufstelldach',en:'Pop-up roof'},vb:[92,-14,694],roofY:88,
  body:'M126 242 '+FRONT+' L566 100 C560 93 552 90 542 90 L126 88 C116 88 112 94 112 104 L112 228 C112 236 118 242 126 242 Z',
  windows:[{x:126,y:104,w:72,h:44,r:6}],door:{x:418,y:100,w:104,h:142,r:4,win:{x:428,y:108,w:84,h:44,r:6},slide:true},
  rail:'M240 152 L418 152',seams:'M118 104 L118 226',
  popup:{hx:150,hy:88,fx:540,fy:30,fabric:'M150 88 L540 90 L540 30 Z',shell:'M140 86 L548 24',win:{x:440,y:50,w:70,h:22}},
  skylights:[],solar:{x:230,w:170,y:68,rot:-8.6},flow:'M315 63 L315 196',lamp:{x:470,y:94}},
 van_ducato:{type:'van',name:{de:'Kastenwagen (Ducato-Typ)',en:'Panel van (Ducato type)'},vb:[97,2,699],roofY:60,
  bottom:242,wheel:{xs:[237,600],r:32},pivot:418,ext:[140,656],flare:600,flareRear:237,
  body:'M154 242 L646 244 C652 244 656 240 656 234 L656 212 C656 206 654 202 650 200 L640 194 C634 191 630 189 627 187 L541 82 C534 72 524 64 510 61 C504 60 498 60 490 60 L154 60 C146 60 140 66 140 74 L140 228 C140 236 146 242 154 242 Z',
  cab:{win:'M546 114 L566 114 L608 178 L546 176 Z',seam:'M470 92 L470 242 M622 192 L618 222',
   mirror:'M612 128 L626 126 L632 156 L622 158 L619 168 L613 168 L615 158 Z',
   headPath:'M632 194 L650 201 L654 213 L637 209 Z',
   bumper:'M624 226 L656 226 L656 238 C656 245 651 250 644 250 L624 250 Z',ind:{x:634,y:219}},
  molding:'M140 222 L630 222 L630 232 L140 232 Z',
  rearBumper:'M140 226 L172 226 L172 248 L154 248 C146 248 140 243 140 236 Z',
  windows:[{x:164,y:116,w:90,h:50,r:8}],door:{x:358,y:90,w:110,h:152,r:4,win:{x:370,y:116,w:76,h:52,r:7},slide:true},
  awning:{x:164,y:62,w:296,h:11},handles:[{x:478,y:180}],vents:[{x:268,y:140,w:36,h:14}],
  rail:'M262 170 L358 170',seams:'M146 76 L146 216',
  cut:[{x:148,y:172,w:48,h:66,r:8},{x:282,y:172,w:122,h:68,r:10}],
  bat:{x:290,y:198,w:54,h:38},fresh:{x:350,y:190,w:50,h:46},grey:{x:290,y:248,w:110,h:20,under:true},gas:{x:158,y:180,w:28,h:54},
  inlet:{x:212,y:188},cable:'M212 195 C211 228 202 262 194 286',cflow:'M219 188 L317 188 L317 198',
  skylights:[{x:152,w:30},{x:392,w:40}],solar:{x:196,w:180,y:60},flow:'M317 60 L317 198',lamp:{x:412,y:80},
  tail:{x:140,y:142,w:6,h:50}}
};
const GROUPS={caravan:['caravan_round','caravan_box','caravan_tandem'],motorhome:['mh_semi','mh_alcove','mh_integrated'],van:['van_high','van_popup','van_ducato']};
const TYPE_NAME={caravan:{de:'Wohnwagen',en:'Caravan'},motorhome:{de:'Wohnmobil',en:'Motorhome'},van:{de:'Camper Van',en:'Camper van'}};
const DIMS={caravan_round:[215,430],caravan_box:[215,430],caravan_tandem:[215,480],mh_semi:[180,400],mh_alcove:[180,400],mh_integrated:[185,420],van_high:[180,404],van_popup:[180,404],van_ducato:[180,404]};

// ---- leveling.js ----
const DEG = Math.PI / 180;

function calcLeveling({ kind, pitch = 0, roll = 0, track, base, tol = 0 }) {
  const p = Math.abs(pitch) <= tol ? 0 : pitch;
  const r = Math.abs(roll) <= tol ? 0 : roll;
  const tp = Math.tan(p * DEG), tr = Math.tan(r * DEG);
  if (kind === 'caravan') {
    return {
      kind, level: p === 0 && r === 0,
      side: r === 0 ? null : (r > 0 ? 'left' : 'right'), wedge: track * Math.abs(tr),
      nose: p === 0 ? null : (p > 0 ? 'lower' : 'raise'), noseCm: base * Math.abs(tp),
    };
  }
  const pos = { fl: [base / 2, -track / 2], fr: [base / 2, track / 2], rl: [-base / 2, -track / 2], rr: [-base / 2, track / 2] };
  const z = {};
  for (const k in pos) z[k] = pos[k][0] * tp + pos[k][1] * tr;
  const top = Math.max(...Object.values(z));
  const wheels = {};
  for (const k in z) wheels[k] = top - z[k];
  return { kind, level: p === 0 && r === 0, wheels };
}

const round5 = (v) => Math.round(v * 2) / 2;

function nearestStep(v, steps) {
  if (!steps || !steps.length) return null;
  let bi = 0;
  steps.forEach((s, i) => { if (Math.abs(s - v) < Math.abs(steps[bi] - v)) bi = i; });
  return { index: bi + 1, value: steps[bi] };
}

function toDegrees(value, unit) {
  const u = String(unit || '°').trim().toLowerCase();
  if (u === '%') return Math.atan(value / 100) / DEG;
  if (u === 'rad') return value / DEG;
  if (u === 'mrad') return value / 1000 / DEG;
  return value;
}

function correctTilt(raw, lv) {
  let a = raw.pitch, b = raw.roll;
  if (lv.swap_axes) [a, b] = [b, a];
  return {
    pitch: a * (lv.invert_pitch ? -1 : 1) - (lv.offset_pitch || 0),
    roll: b * (lv.invert_roll ? -1 : 1) - (lv.offset_roll || 0),
  };
}

// ---- sources.js ----
function chargeSources(st, v, chargerMin) {
  const pw = st.power === 'ok' ? v.power : null;
  const batCharging = pw !== null && pw > 5;
  const solarActive = st.solar === 'ok' && v.solar > 5;
  let chargerActive = false;
  if (st.chargerPower === 'ok') chargerActive = v.chargerPower >= (+chargerMin || 0) && (st.charger === 'none' || (st.charger === 'ok' && !!v.charger));
  else if (st.chargerPower === 'none' && st.charger === 'ok') chargerActive = !!v.charger;
  const charger = (st.charger === 'none' && st.chargerPower === 'none') ? 'none'
    : (st.charger === 'ok' || st.chargerPower === 'ok') ? 'ok' : 'off';
  const anySource = st.solar !== 'none' || charger !== 'none';
  return {
    pw, batCharging, solarActive, chargerActive, charger, anySource,
    unknown: batCharging && anySource && !solarActive && !chargerActive,
  };
}

function batteryHours(soc, power, unit, capAh, volt) {
  if (!(capAh > 0) || !(volt > 0) || !Number.isFinite(soc) || !Number.isFinite(power)) return null;
  const w = powerW(power, unit, volt);
  if (Math.abs(w) <= 5) return null;
  const s = Math.min(100, Math.max(0, soc)), wh = capAh * volt;
  if ((w > 0 && s >= 99) || (w < 0 && s <= 0)) return null;
  return { charging: w > 0, hours: w > 0 ? (100 - s) / 100 * wh / w : s / 100 * wh / -w };
}

function powerW(v, unit, volt) {
  const u = String(unit || 'W').trim();
  return u === 'kW' ? v * 1000 : u === 'A' ? v * volt : u === 'mA' ? v * volt / 1000 : v;
}
const toW = (v, unit) => (String(unit || '').trim() === 'kW' ? v * 1000 : v);
const W_KEYS = ['power', 'solar', 'solar2', 'chargerPower'];
const inW = (k, v, unit) => (W_KEYS.includes(k) && String(unit || '').trim() === 'kW' ? [v * 1000, 'W'] : [v, unit]);

const badPowerUnit = (unit) => /^([mkMG]?Wh|m?Ah|m?V|%)$/i.test(String(unit || '').trim());
function toKWh(v, unit) {
  const f = { '': 1, kwh: 1, wh: 0.001, mwh: 1000 }[String(unit || '').trim().toLowerCase()];
  return f === undefined ? null : v * f;
}
const unitFits = (k, unit) => (W_KEYS.includes(k) ? !badPowerUnit(unit) : k === 'solarE' || k === 'solar2E' ? toKWh(1, unit) !== null : true);

const numState = (s) => (/^\s*[+-]?\d+(\.\d+)?(e[+-]?\d+)?\s*$/i.test(String(s)) ? Number(s) : null);
function decimalsOf(state, precision) {
  if (Number.isInteger(precision) && precision >= 0) return Math.min(precision, 6);
  const m = /\.(\d+)/.exec(String(state));
  return m ? Math.min(2, m[1].length) : 0;
}
const limitOf = (v, min, max) => (min !== null && v < min ? 'low' : max !== null && v > max ? 'high' : '');

function solarTotal(parts) {
  const used = parts.filter((p) => p.st !== 'none');
  if (!used.length) return { st: 'none', w: 0 };
  const ok = used.filter((p) => p.st === 'ok');
  if (!ok.length) return { st: 'off', w: 0 };
  return { st: 'ok', w: ok.reduce((s, p) => s + toW(p.v, p.unit), 0) };
}

function sourceKey(src) {
  if (!src.batCharging) return '';
  if (src.solarActive && src.chargerActive) return 'both';
  if (src.solarActive) return 'solar';
  if (src.chargerActive) return 'charger';
  return src.unknown ? 'unknown' : '';
}

// ---- climate.js ----
const CL_ACTS = { heating: 'heat', preheating: 'heat', cooling: 'cool', drying: 'air', fan: 'air', defrosting: 'air', idle: null };
const CL_MODES = { heat: 'heat', cool: 'cool', heat_cool: 'air', auto: 'air', dry: 'air', fan_only: 'air' };
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function climateInfo(state, attrs) {
  const a = attrs || {}, on = state !== 'off';
  const one = on ? numState(a.temperature) : null, l = on ? numState(a.target_temp_low) : null, h = on ? numState(a.target_temp_high) : null;
  const act = on && has(CL_ACTS, a.hvac_action) ? a.hvac_action : '', mode = on && has(CL_MODES, state) ? state : '';
  return {
    on, cur: numState(a.current_temperature),
    lo: one !== null ? one : l !== null ? l : h, hi: one !== null ? one : h !== null ? h : l,
    act, mode, tone: !on ? 'off' : (act && CL_ACTS[act]) || (mode ? CL_MODES[mode] : 'air'),
  };
}

// ---- alarm.js ----
const AL_MODES = [['away', 2, 'away'], ['night', 4, 'night'], ['home', 1, 'home'], ['vacation', 32, 'vacation'], ['custom_bypass', 16, 'custom']];

const alarmModes = (f) => AL_MODES.filter(([, bit]) => (Number(f) | 0) & bit).map(([m]) => m);

function alarmKind(s) {
  if (['disarmed', 'arming', 'pending', 'disarming', 'triggered'].includes(s)) return s;
  return /^armed_/.test(s) ? 'armed' : 'other';
}

function alarmNeedsCode(state, a) {
  if (!a || !a.code_format) return false;
  return !(state === 'disarmed' && a.code_arm_required === false);
}

const openSensors = (a) => (a && a.open_sensors && typeof a.open_sensors === 'object' ? Object.entries(a.open_sensors) : []);

const isAlarmo = (a) => !!a && ('open_sensors' in a || 'arm_mode' in a);

function alarmRemaining(delay, lastChanged, now) {
  const d = Number(delay), t0 = Date.parse(lastChanged);
  if (!(d > 0) || !Number.isFinite(t0)) return null;
  return Math.max(0, Math.min(d, Math.ceil(d - (now - t0) / 1000)));
}

function forceMode(last, modes) {
  if (modes.includes(last)) return last;
  if (modes.length !== 1 && modes.includes('away')) return 'away';
  return modes[0] || null;
}

function alarmCall(entity, action, mode, code) {
  const c = code ? { code } : {};
  if (action === 'disarm') return ['alarm_control_panel', 'alarm_disarm', { entity_id: entity, ...c }];
  if (action === 'force') {
    const m = AL_MODES.find((x) => x[0] === mode);
    return ['alarmo', 'arm', { entity_id: entity, mode: m ? m[2] : 'away', force: true, ...c }];
  }
  return ['alarm_control_panel', `alarm_arm_${mode}`, { entity_id: entity, ...c }];
}

// ---- departure.js ----
const ALL = ['caravan', 'motorhome', 'van'];
const DEP_POINTS = [
  ['lockers', ALL], ['windows', ALL], ['roof', ['van_popup']], ['gas', ALL], ['shore', ALL], ['awning', ALL], ['step', ['motorhome', 'van']],
  ['steadies', ['caravan']], ['chocks', ALL], ['jockey', ['caravan']], ['hitch', ['caravan']], ['plug', ['caravan']], ['handbrake', ['caravan']],
];
const DEP_IDS = DEP_POINTS.map(([id]) => id);
const depDefaults = (vehicle, outline) => DEP_POINTS.filter(([, f]) => f.includes(vehicle) || f.includes(outline)).map(([id]) => id);

const READY = { binary_sensor: 'off', switch: 'off', light: 'off', input_boolean: 'off', fan: 'off', cover: 'closed', valve: 'closed', lock: 'locked' };

function depCheck(item, s, shown) {
  if (!s || s.state === 'unavailable' || s.state === 'unknown') return 'unknown';
  const low = (x) => String(x).trim().toLowerCase();
  if (item.state !== null) return low(s.state) === low(item.state) || (shown !== undefined && low(shown) === low(item.state)) ? 'ok' : 'open';
  if (item.min !== null || item.max !== null) { const n = numState(s.state); return n === null ? 'unknown' : limitOf(n, item.min, item.max) ? 'open' : 'ok'; }
  if (s.attributes && s.attributes.device_class === 'connectivity') return 'unknown';
  const want = READY[item.entity.split('.')[0]];
  return want ? (s.state === want ? 'ok' : 'open') : 'unknown';
}

const TICK_MS = 12 * 3600 * 1000;
function pruneTicks(ticks, now) {
  const out = {};
  if (ticks && typeof ticks === 'object' && !Array.isArray(ticks)) for (const [k, ts] of Object.entries(ticks)) if (Number.isFinite(ts) && now - ts < TICK_MS && now - ts > -60000) out[k] = ts;
  return out;
}

// ---- config.js ----
const ENTITY_KEYS = {
  battery: 'battery', battery_power: 'power', solar: 'solar', solar2: 'solar2',
  solar_energy: 'solarE', solar2_energy: 'solar2E', charger: 'charger', charger_power: 'chargerPower',
  fresh: 'fresh', grey: 'grey', gas: 'gas', gas2: 'gas2', temp_inside: 'tempIn', humidity_inside: 'humIn', temp_outside: 'tempOut',
  temp_fridge: 'tempFridge', temp_freezer: 'tempFreezer',
  pump: 'pump', light_inside: 'lightIn', light_outside: 'lightOut', pitch: 'pitch', roll: 'roll', alarm: 'alarm',
};
const CFG_OF = Object.fromEntries(Object.entries(ENTITY_KEYS).map(([c, k]) => [k, c]));
const BOOL_KEYS = new Set(['charger', 'pump', 'lightIn', 'lightOut']);
const VEHICLES = ['caravan', 'motorhome', 'van'];
const NAME_KEYS = ['battery', 'solar', 'solar2', 'charger', 'fresh', 'grey', 'gas', 'gas2', 'temp_inside', 'humidity_inside', 'temp_outside',
  'temp_fridge', 'temp_freezer', 'pump', 'light_inside', 'light_outside', 'alarm'];
const MAX_SWITCHES = 6;
const MAX_SENSORS = 6;
const MAX_CLIMATE = 4;
const MAX_DEPARTURE = 10;
const MAX_NAME = 40;

const cfgNum = (x, d) => { const n = typeof x === 'number' ? x : typeof x === 'string' && x.trim() ? Number(x) : NaN; return Number.isFinite(n) ? n : d; };
const cfgClamp = (v, a, b) => Math.min(b, Math.max(a, v));

function parseSteps(s) {
  let arr = [];
  if (Array.isArray(s)) arr = s;
  else if (typeof s === 'number') arr = [s];
  else if (typeof s === 'string') arr = s.split(/[;,\s]+/);
  return arr.map(Number).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
}

function normalizeDeparture(raw, vehicle, outline, forced) {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  if (!forced && raw !== true && (raw !== o || o.enabled === false)) return null;
  const str = (x, max) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, max) : null);
  const items = (Array.isArray(o.items) ? o.items : []).map((s) => {
    const p = typeof s === 'string' ? (/^[a-z_]+\.[a-z0-9_]+$/.test(s.trim()) ? { entity: s } : { name: s }) : (s && typeof s === 'object' ? s : {});
    const entity = typeof p.entity === 'string' && p.entity.includes('.') ? p.entity.trim() : null, name = str(p.name, 60);
    if (!entity) return name ? { entity: null, name, state: null, min: null, max: null } : null;
    const state = typeof p.state === 'boolean' ? (p.state ? 'on' : 'off') : str(typeof p.state === 'number' ? String(p.state) : p.state, 60);
    return { entity, name, state, min: cfgNum(p.min, null), max: cfgNum(p.max, null) };
  }).filter(Boolean).slice(0, MAX_DEPARTURE);
  return { auto: o.auto !== false, standard: Array.isArray(o.standard) ? DEP_IDS.filter((id) => o.standard.includes(id)) : depDefaults(vehicle, outline), items };
}

function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Camper Card: Konfiguration fehlt / configuration missing');
  let vehicle = VEHICLES.includes(raw.vehicle) ? raw.vehicle : (raw.outline && V[raw.outline] ? V[raw.outline].type : 'caravan');
  let outline = raw.outline && V[raw.outline] && V[raw.outline].type === vehicle ? raw.outline : GROUPS[vehicle][0];
  const entities = {};
  const ent = raw.entities && typeof raw.entities === 'object' ? raw.entities : {};
  for (const key of [...Object.keys(ENTITY_KEYS), 'gas_availability', 'gas2_availability']) {
    if (typeof ent[key] === 'string' && ent[key].includes('.')) entities[key] = ent[key].trim();
  }
  const names = {};
  const nm = raw.names && typeof raw.names === 'object' ? raw.names : {};
  const txt = (x) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, MAX_NAME) : null);
  for (const key of NAME_KEYS) { const n = txt(nm[key]); if (n) names[ENTITY_KEYS[key]] = n; }
  const pumpName = txt(raw.pump_name);
  if (pumpName && !names.pump) names.pump = pumpName;
  const list = (x, max, extra) => (Array.isArray(x) ? x : []).map((s) => {
    const o = typeof s === 'string' ? { entity: s } : (s && typeof s === 'object' ? s : {});
    const entity = typeof o.entity === 'string' && o.entity.includes('.') ? o.entity.trim() : null;
    const icon = typeof o.icon === 'string' && /^[a-z]+:[a-z0-9-]+$/.test(o.icon.trim()) ? o.icon.trim() : null;
    return entity ? { entity, name: txt(o.name), icon, ...(extra ? extra(o) : {}) } : null;
  }).filter(Boolean).slice(0, max);
  const switches = list(raw.switches, MAX_SWITCHES);
  const sensors = list(raw.sensors, MAX_SENSORS, (o) => ({ min: cfgNum(o.min, null), max: cfgNum(o.max, null) }));
  const climate = list(raw.climate && !Array.isArray(raw.climate) ? [raw.climate] : raw.climate, MAX_CLIMATE);
  const limit = (x) => { const n = cfgNum(x, null); return n === null ? null : cfgClamp(n, -40, 40); };
  const cap = cfgNum(raw.battery_capacity, 0);
  const lv = raw.leveling && typeof raw.leveling === 'object' ? raw.leveling : {};
  const dims = DIMS[outline];
  const track = cfgNum(lv.track, null), base = cfgNum(lv.base, null);
  return {
    type: raw.type,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : null,
    vehicle, outline,
    offline: raw.offline === 'hide' ? 'hide' : 'grey',
    show: ['overview', 'leveling', 'departure'].includes(raw.show) ? raw.show : 'all',
    layout: raw.layout === 'wide' || raw.layout === 'stacked' ? raw.layout : 'auto',
    departure: normalizeDeparture(raw.departure, vehicle, outline, raw.show === 'departure'),
    language: raw.language === 'de' || raw.language === 'en' ? raw.language : 'auto',
    pump_name: pumpName,
    names,
    charger_min_power: Math.max(0, cfgNum(raw.charger_min_power, 10)),
    charger_toggle: raw.charger_toggle === true,
    battery_capacity: cap > 0 ? cap : null,
    battery_voltage: cfgClamp(cfgNum(raw.battery_voltage, 12.8), 6, 60),
    frost_warning: raw.frost_warning !== false,
    frost_temp: cfgClamp(cfgNum(raw.frost_temp, 3), -10, 10),
    humidity_max: cfgClamp(cfgNum(raw.humidity_max, 70), 40, 100),
    fridge_max: limit(raw.fridge_max),
    freezer_max: limit(raw.freezer_max),
    switches, sensors, climate,
    alarm_controls: raw.alarm_controls !== false,
    entities,
    leveling: {
      track: track !== null && track > 0 ? track : dims[0],
      base: base !== null && base > 0 ? base : dims[1],
      defaults: !(track > 0) || !(base > 0),
      max_wedge: Math.max(0, cfgNum(lv.max_wedge, 12)),
      steps: parseSteps(lv.steps),
      tolerance: cfgClamp(cfgNum(lv.tolerance, 0.2), 0, 5),
      invert_pitch: lv.invert_pitch === true,
      invert_roll: lv.invert_roll === true,
      swap_axes: lv.swap_axes === true,
      offset_pitch: cfgNum(lv.offset_pitch, 0),
      offset_roll: cfgNum(lv.offset_roll, 0),
    },
  };
}

// ---- card.js ----
const VERSION = "0.9.0";
const EX = 2.5, MAXA = 7, BUB = 20, HOLD_MS = 900;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let C = null;
const t = (k) => (STRINGS[C.lang] && STRINGS[C.lang][k]) ?? STRINGS.en[k] ?? k;
const nf = (v, d = 0) => new Intl.NumberFormat(C.locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
const sgn = (v, d = 1) => { const r = +v.toFixed(d); return (r > 0 ? '+' : r < 0 ? '−' : '') + nf(Math.abs(r), d); };
const cm = (v) => { const r = round5(v); return nf(r, Number.isInteger(r) ? 0 : 1) + ' cm'; };
const st = (k) => { let r = C.raw[k] || 'none'; if (r === 'off' && C.cfg.offline === 'hide') r = 'none'; if (k === 'grey' && C.cfg.vehicle === 'caravan') r = 'none'; return r; };
const val = (k) => C.v[k];
const unitOf = (k, d) => C.unit[k] || d;
const pct = (k) => clamp(val(k), 0, 100);
const visA = () => clamp(-C.anim.p * EX, -MAXA, MAXA);
const miniP = () => clamp(-C.anim.p * EX, -14, 14);
const miniR = () => clamp(-C.anim.r * EX, -14, 14);
const isOff = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
const twoGas = () => !!(C.cfg.entities.gas && C.cfg.entities.gas2);
const twoSolar = () => !!(C.cfg.entities.solar && C.cfg.entities.solar2);
function nameOf(k, def) {
  const own = C.cfg.names && C.cfg.names[k];
  if (own) return esc(own);
  if (k === 'gas2') return twoGas() ? `${t('gas')} 2` : t('gas');
  if (k === 'gas' && twoGas()) return `${t('gas')} 1`;
  if (k === 'solar2') return twoSolar() ? `${t('solar')} 2` : t('solar');
  if (k === 'solar' && twoSolar()) return `${t('solar')} 1`;
  return def !== undefined ? def : t(k);
}
const shortOf = (k, def) => { const own = C.cfg.names && C.cfg.names[k]; return own ? (own.length <= 10 ? esc(own) : '') : def; };
const degC = (k) => (/F/.test(unitOf(k, '°C')) ? (val(k) - 32) * 5 / 9 : val(k));
function frostOf(k) {
  const b = C.d[k];
  if (!C.cfg.frost_warning || !b || st(k) !== 'ok' || val(k) <= 2) return null;
  for (const tk of b.under ? ['tempOut', 'tempIn'] : ['tempIn', 'tempOut']) if (st(tk) === 'ok') return degC(tk) < C.cfg.frost_temp ? tk : null;
  return null;
}
const NB = '\u00a0';
const frostTxt = (tk) => `${t('frost')} · ${nf(val(tk), 1)}${NB}${esc(unitOf(tk, '°C'))}`;
function dur(h) {
  if (h < 0.95) return `${Math.min(55, Math.max(5, Math.round(h * 12) * 5))}${NB}${t('uMin')}`;
  if (h < 10) { const r = Math.max(1, Math.round(h * 2) / 2); return `${nf(r, Number.isInteger(r) ? 0 : 1)}${NB}${t('uH')}`; }
  if (h < 48) return `${nf(Math.round(h))}${NB}${t('uH')}`;
  const d = Math.round(h / 24);
  return d > 30 ? t('over30') : `${nf(d)}${NB}${t('uDays')}`;
}
function runTxt() {
  if (st('battery') !== 'ok' || st('power') !== 'ok') return '';
  const r = batteryHours(val('battery'), val('power'), unitOf('power', 'W'), C.cfg.battery_capacity, C.cfg.battery_voltage);
  return r ? t(r.charging ? 'runFull' : 'runLeft').replace('{}', dur(r.hours)) : '';
}

function readStates(hass, cfg) {
  const out = { st: {}, v: {}, unit: {}, al: null };
  for (const [ck, k] of Object.entries(ENTITY_KEYS)) {
    const id = cfg.entities[ck];
    if (!id) { out.st[k] = 'none'; continue; }
    const s = hass.states[id];
    if (isOff(s)) { out.st[k] = 'off'; continue; }
    if (k === 'alarm') { out.st[k] = 'ok'; out.v[k] = s.state; out.al = { a: s.attributes || {}, lc: s.last_changed }; continue; }
    if (BOOL_KEYS.has(k)) { out.st[k] = 'ok'; out.v[k] = s.state === 'on'; continue; }
    const n = parseFloat(s.state);
    if (!Number.isFinite(n)) { out.st[k] = 'off'; continue; }
    const u = s.attributes && s.attributes.unit_of_measurement;
    if (!unitFits(k, u)) { out.st[k] = 'bad'; out.unit[k] = u; continue; }
    out.st[k] = 'ok'; [out.v[k], out.unit[k]] = inW(k, n, u);
  }
  for (const [k, ak] of [['gas', 'gas_availability'], ['gas2', 'gas2_availability']]) {
    const ga = cfg.entities[ak];
    if (ga && out.st[k] === 'ok' && isOff(hass.states[ga])) out.st[k] = 'off';
  }
  return out;
}

const IC = {
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21.5 10.5v3"/><path d="M6.5 10.5v3M10 10.5v3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  grey: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9 14c1-1 2-1 3 0s2 1 3 0"/>',
  gas: '<path d="M9.5 3h5M10.5 3v3M13.5 3v3"/><rect x="6.5" y="6" width="11" height="15" rx="3.5"/>',
  temp: '<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z"/>',
  fridge: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>',
  pump: '<path d="M4 9h9a4 4 0 0 1 4 4v1"/><path d="M9 9V5M6 5h6"/><path d="M17 17s1.6 1.8 1.6 3a1.6 1.6 0 0 1-3.2 0c0-1.2 1.6-3 1.6-3z"/>',
  bulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  lamp: '<path d="M5 21h14M12 21V10"/><path d="M8 10h8l-1.5-6h-5z"/>',
  plug: '<path d="M9 3v5M15 3v5"/><path d="M6.5 8h11v3a5.5 5.5 0 0 1-11 0z"/><path d="M12 16.5V21"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', warn: '<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5M12 17.4v.1"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  hum: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9.6 16.6l4.8-5.2"/><circle cx="9.9" cy="12.4" r=".8"/><circle cx="14.1" cy="15.8" r=".8"/>',
  power: '<path d="M12 3.5v8"/><path d="M7 6.8a7 7 0 1 0 10 0"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.2 2.9 7.9 7 9.5 4.1-1.6 7-5.3 7-9.5V6z"/>',
};
IC.flame = '<path d="M12 3c.6 3.4 5.5 5.6 5.5 10.6A5.5 5.5 0 0 1 12 19.5a5.5 5.5 0 0 1-5.5-5.9c0-2 .9-3.4 2-4.6.3 1.4 1 2.2 1.8 2.6C10 8.6 10.4 5.4 12 3z"/>';
IC.gauge = '<path d="M4.5 18a9 9 0 1 1 15 0"/><path d="M12 14l4-4.5"/><circle cx="12" cy="14" r="1.4"/>';
IC.door = '<path d="M7 21V4h10v17M4 21h16"/><path d="M14 12.5v.1"/>';
IC.shieldOk = IC.shield + '<path d="M9 12l2.2 2.2L15.5 10"/>';
IC.shieldAl = IC.shield + '<path d="M12 8v4.5M12 15.6v.1"/>';
const ic = (n, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

const rr = (x, y, w, h, r, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" ${a}/>`;
function windowEl(w, on, i) {
  const r = w.r || 6;
  const glow = on ? rr(w.x - 3, w.y - 3, w.w + 6, w.h + 6, r + 3, 'fill="var(--c-light)" opacity=".42" filter="url(#fGlow)"') : '';
  const glass = on ? `${rr(w.x, w.y, w.w, w.h, r, 'fill="url(#gWarm)"')}${rr(w.x, w.y, w.w, w.h, r, 'fill="url(#gTint)" opacity=".2"')}
      ${rr(w.x + 3, w.y + 3, w.w - 6, Math.max(4, w.h * 0.16), Math.max(2, r - 3), 'fill="#8a4f14" opacity=".2"')}`
    : rr(w.x, w.y, w.w, w.h, r, 'fill="url(#gGlass)"');
  const refl = `<path d="M${w.x + w.w * 0.12} ${w.y + w.h} L${w.x + w.w * 0.38} ${w.y} L${w.x + w.w * 0.5} ${w.y} L${w.x + w.w * 0.24} ${w.y + w.h} Z" fill="#fff" opacity=".1"/>`;
  return `${glow}<clipPath id="cw${i}">${rr(w.x, w.y, w.w, w.h, r)}</clipPath>${glass}<g clip-path="url(#cw${i})">${refl}</g>${rr(w.x, w.y, w.w, w.h, r, 'fill="none" stroke="var(--frame)" stroke-width="3"')}`;
}
function doorEl(D, on, i) {
  return `${rr(D.x, D.y, D.w, D.h, D.r, `fill="${D.slide ? 'none' : 'url(#gBody)'}" stroke="var(--body-line)" stroke-width="1.3"`)}
    ${windowEl(D.win, on, i)}
    ${D.slide ? rr(D.x + 8, D.y + D.h * 0.52, 16, 4, 2, 'fill="var(--frame)" opacity=".8"') : rr(D.x + D.w - 11, D.y + D.h * 0.52, 4, 16, 2, 'fill="var(--frame)" opacity=".8"')}
    ${D.slide ? '' : rr(D.x + 5, D.y + D.h + 6, D.w - 10, 5, 2, 'fill="var(--plastic)"')}`;
}
function hatchEl(h) {
  return rr(h.x, h.y, h.w, h.h, h.r, 'fill="none" stroke="var(--body-line)" stroke-width="1.1"')
    + (h.lock ? rr(h.x + h.w - 14, h.y + h.h / 2 - 3, 8, 6, 2, 'fill="var(--frame)" opacity=".7"') : rr(h.x + h.w / 2 - 4, h.y + 4, 8, 4, 2, 'fill="var(--frame)" opacity=".6"'));
}
function ventEl(g) {
  let l = ''; for (let y = g.y + 4; y < g.y + g.h - 2; y += 4) l += `<line x1="${g.x + 4}" y1="${y}" x2="${g.x + g.w - 4}" y2="${y}"/>`;
  return `${rr(g.x, g.y, g.w, g.h, 3, 'fill="var(--plastic)"')}<g stroke="var(--body-line)" stroke-width="1.2" opacity=".8">${l}</g>`;
}
function awningEl(A) {
  return `${rr(A.x, A.y, A.w, A.h, A.h / 2, 'fill="var(--metal)" stroke="var(--body-line)" stroke-width="1.1"')}
    ${rr(A.x + 6, A.y + 2.5, A.w - 12, 2, 1, 'fill="#fff" opacity=".35"')}${rr(A.x + A.w - 8, A.y - 1, 8, A.h + 2, 3, 'fill="var(--plastic)"')}`;
}
function skylightEl(k, y) {
  return `<path d="M${k.x} ${y + 1} Q${k.x + 2} ${y - 7} ${k.x + 9} ${y - 7} L${k.x + k.w - 9} ${y - 7} Q${k.x + k.w - 2} ${y - 7} ${k.x + k.w} ${y + 1} Z" fill="var(--cut-a)" stroke="var(--body-line)" stroke-width="1.2"/>
  <path d="M${k.x + 8} ${y - 4} L${k.x + k.w * 0.45} ${y - 4}" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`;
}
function wheelEl(x, cy, r) {
  const rim = r * 0.6; let sp = '';
  for (let k = 0; k < 5; k++) { const a = k * 72 * DEG - Math.PI / 2; sp += `<line x1="${x}" y1="${cy}" x2="${(x + Math.cos(a) * rim * 0.84).toFixed(1)}" y2="${(cy + Math.sin(a) * rim * 0.84).toFixed(1)}"/>`; }
  return `<circle cx="${x}" cy="${cy}" r="${r}" fill="url(#gTire)"/>
    <circle cx="${x}" cy="${cy}" r="${r - 3.5}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1"/>
    <circle cx="${x}" cy="${cy}" r="${rim}" fill="url(#gRim)" stroke="var(--frame)" stroke-width="1"/>
    <g stroke="var(--rim-2)" stroke-width="${(r * 0.12).toFixed(1)}" stroke-linecap="round">${sp}</g>
    <circle cx="${x}" cy="${cy}" r="${(r * 0.17).toFixed(1)}" fill="var(--metal)" stroke="var(--frame)" stroke-width=".8"/>`;
}
function towEl(d) {
  const T = d.tow, y = T.y, j = T.jockey, h = T.hitch;
  return `<path d="${T.beam}" fill="var(--metal)"/>
    ${rr(j - 4, y - 6, 8, 270 - y + 6, 2, 'fill="var(--metal)"')}${rr(j - 7, y - 4, 14, 10, 2, 'fill="var(--plastic)"')}${rr(j - 6, 266, 12, 9, 2, 'fill="var(--plastic)"')}
    <circle cx="${j}" cy="275" r="11" fill="url(#gTire)"/><circle cx="${j}" cy="275" r="4.5" fill="var(--rim)"/>
    <path d="M${h - 12} ${y - 6} L${h + 8} ${y - 6} Q${h + 18} ${y - 6} ${h + 18} ${y + 2} L${h + 18} ${y + 5} Q${h + 18} ${y + 9} ${h + 14} ${y + 9} L${h - 12} ${y + 9} Z" fill="var(--plastic)"/>
    <path d="M${h - 8} ${y - 6} L${h - 26} ${y - 15}" stroke="var(--plastic)" stroke-width="4" stroke-linecap="round"/>
    <path d="${T.cover}" fill="url(#gBody)" stroke="var(--body-line)" stroke-width="1.2"/>
    ${d.steadies.map((x) => `<path d="M${x} ${d.bottom} L${x + 20} ${d.bottom} L${x + 26} ${d.bottom + 7} L${x + 6} ${d.bottom + 7} Z" fill="var(--plastic)"/>`).join('')}`;
}
function popupEl(P) {
  let pl = ''; const k = (P.fy - P.hy) / (P.fx - P.hx);
  for (let x = P.hx + 34; x < P.fx; x += 36) pl += `<line x1="${x}" y1="${P.hy + 1}" x2="${x}" y2="${(P.hy + (x - P.hx) * k + 3).toFixed(1)}"/>`;
  return `<path d="${P.fabric}" fill="var(--tent)" stroke="var(--tent-line)" stroke-width="1"/>
    <g stroke="var(--tent-line)" stroke-width="1" opacity=".55">${pl}</g>
    ${rr(P.win.x, P.win.y, P.win.w, P.win.h, 4, 'fill="var(--glass-b)" opacity=".7" stroke="var(--tent-line)"')}
    <path d="${P.shell}" stroke="var(--body-line)" stroke-width="10" stroke-linecap="round"/>
    <path d="${P.shell}" stroke="var(--body)" stroke-width="8" stroke-linecap="round"/>`;
}
function cutEl(c, i) {
  return `<clipPath id="cc${i}">${rr(c.x, c.y, c.w, c.h, c.r)}</clipPath>${rr(c.x, c.y, c.w, c.h, c.r, 'fill="url(#gCut)"')}
    <g clip-path="url(#cc${i})">${rr(c.x, c.y, c.w, 14, 0, 'fill="url(#gCutShade)"')}${rr(c.x, c.y + c.h - 6, c.w, 6, 0, 'fill="var(--cut-line)" opacity=".55"')}</g>
    ${rr(c.x, c.y, c.w, c.h, c.r, 'fill="none" stroke="var(--body-hi)" stroke-width="3.5"')}
    ${rr(c.x - 1.5, c.y - 1.5, c.w + 3, c.h + 3, c.r + 1.5, 'fill="none" stroke="var(--body-line)" stroke-width="1"')}`;
}
function tankEl(id, b, color, p, state, shortName, warn) {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = visA(), r = b.under ? 6 : 9;
  let inner = '';
  if (state === 'ok' && p > 0) {
    const ly = b.y + b.h * (1 - p / 100);
    inner = `<g clip-path="url(#ct${id})"><g class="counter" data-cx="${cx}" data-cy="${cy}" transform="rotate(${-a} ${cx} ${cy})">
      ${rr(b.x - 80, ly, b.w + 160, b.h + 80, 0, `fill="${color}"`)}${rr(b.x - 80, ly, b.w + 160, b.h + 80, 0, 'fill="url(#gLiquid)"')}
      <line x1="${b.x - 80}" y1="${ly + 0.8}" x2="${b.x + b.w + 80}" y2="${ly + 0.8}" stroke="#fff" stroke-opacity=".65" stroke-width="1.6"/></g></g>`;
  }
  if (state === 'off') inner = `<g clip-path="url(#ct${id})">${rr(b.x, b.y, b.w, b.h, 0, 'fill="url(#pHatch)"')}</g>`;
  const fit = b.under ? `<path d="M${b.x + 12} ${b.y - 6} L${b.x + 12} ${b.y + b.h} M${b.x + b.w - 12} ${b.y - 6} L${b.x + b.w - 12} ${b.y + b.h}" stroke="var(--metal)" stroke-width="3"/>`
    : rr(b.x + b.w * 0.7, b.y - 5, 12, 6, 2, 'fill="var(--tank-line)"');
  const line = warn ? 'var(--c-warn)' : 'var(--tank-line)';
  const label = state === 'off' ? `<text class="pct${b.under ? ' not-small' : ''}" x="${cx}" y="${cy}" style="font-weight:500">${t('offline')}</text>`
    : `<text class="pct not-small" x="${cx}" y="${cy}">${b.w >= 76 && shortName ? shortName + ' ' : ''}${nf(p)} %</text>${b.under ? '' : `<text class="pct only-small" x="${cx}" y="${cy}">${nf(p)} %</text>`}`;
  return `<clipPath id="ct${id}">${rr(b.x, b.y, b.w, b.h, r)}</clipPath>${b.under ? '' : fit}${rr(b.x, b.y, b.w, b.h, r, 'fill="var(--tank)"')}${inner}
    ${rr(b.x + 5, b.y + 4, Math.max(5, b.w * 0.07), b.h - 8, 2.5, 'fill="#fff" opacity=".28"')}${b.under ? fit : ''}
    ${rr(b.x, b.y, b.w, b.h, r, `fill="none" stroke="${line}" stroke-width="${warn ? 2.2 : 1.3}"`)}${label}`;
}
function gasEl(id, b, p, state, warn) {
  const x = b.x, y = b.y, w = b.w, h = b.h, top = y + 13, bot = y + h - 5, cx = x + w / 2, cyb = (top + bot) / 2, a = visA();
  const body = `M${x} ${top + 9} Q${x} ${top} ${x + 9} ${top} L${x + w - 9} ${top} Q${x + w} ${top} ${x + w} ${top + 9} L${x + w} ${bot - 3} Q${x + w} ${bot} ${x + w - 3} ${bot} L${x + 3} ${bot} Q${x} ${bot} ${x} ${bot - 3} Z`;
  let inner = '';
  if (state === 'ok' && p > 0) {
    const ly = top + (bot - top) * (1 - p / 100);
    inner = `<g clip-path="url(#ctGas${id})"><g class="counter" data-cx="${cx}" data-cy="${cyb}" transform="rotate(${-a} ${cx} ${cyb})">${rr(x - 40, ly, w + 80, h + 40, 0, 'fill="var(--c-gas)"')}${rr(x - 40, ly, w + 80, h + 40, 0, 'fill="url(#gLiquid)"')}</g></g>`;
  }
  if (state === 'off') inner = `<g clip-path="url(#ctGas${id})">${rr(x, top, w, bot - top, 0, 'fill="url(#pHatch)"')}</g>`;
  const line = warn ? 'var(--c-warn)' : 'var(--tank-line)';
  const txt = state === 'ok' ? `<text class="pct not-small" x="${cx}" y="${cyb + 2}">${nf(p)}</text>` : '';
  return `<clipPath id="ctGas${id}"><path d="${body}"/></clipPath>
    <path d="M${x + 5} ${top} L${x + 5} ${y + 5} Q${x + 5} ${y + 2} ${x + 8} ${y + 2} L${x + w - 8} ${y + 2} Q${x + w - 5} ${y + 2} ${x + w - 5} ${y + 5} L${x + w - 5} ${top}" fill="none" stroke="var(--metal)" stroke-width="2.4"/>
    ${rr(cx - 3, y + 5, 6, top - y - 4, 1.5, 'fill="var(--plastic)"')}<path d="${body}" fill="var(--tank)"/>${inner}
    ${rr(x + 4, top + 5, 4, bot - top - 10, 2, 'fill="#fff" opacity=".28"')}<path d="${body}" fill="none" stroke="${line}" stroke-width="${warn ? 2.2 : 1.3}"/>
    ${rr(x + 3, bot, w - 6, 5, 1.5, 'fill="var(--metal)"')}${txt}`;
}
const batColor = (p) => p < 20 ? 'var(--c-bat-low)' : p < 40 ? 'var(--c-bat-mid)' : 'var(--c-bat)';
function batEl(b, p, state, charging) {
  const bx = b.x, by = b.y + 4, bw = b.w, bh = b.h - 4, wx = bx + 5, wy = by + 9, ww = bw - 10, wh = bh - 14, cx = bx + bw / 2, cy = wy + wh / 2;
  const fill = state === 'ok' ? rr(wx, wy, ww * clamp(p, 0, 100) / 100, wh, 3, `fill="${batColor(p)}"`) : rr(wx, wy, ww, wh, 3, 'fill="url(#pHatch)"');
  const bolt = (state === 'ok' && charging) ? `<path class="not-small" d="M${wx + 7} ${cy - 7} l-4.5 8 h3.6 l-1.3 6 l5.4 -8.6 h-3.6 l1.3 -5.4 z" fill="var(--frame)"/>` : '';
  const lbl = state === 'ok' ? `<text class="pct not-small" x="${cx + (charging ? 6 : 0)}" y="${cy}">${nf(p)} %</text><text class="pct only-small" x="${cx}" y="${cy}">${nf(p)}</text>`
    : `<text class="pct not-small" x="${cx}" y="${cy}" style="font-weight:500">${t('offline')}</text><text class="pct only-small" x="${cx}" y="${cy}">–</text>`;
  return `${rr(bx + 7, b.y, 9, 6, 2, 'fill="#d4443a"')}${rr(bx + bw - 16, b.y, 9, 6, 2, 'fill="#2a2f35"')}
    ${rr(bx, by, bw, bh, 5, 'fill="url(#gBat)" stroke="var(--frame)" stroke-width="1"')}${rr(bx + 5, by + 3, bw - 10, 2, 1, 'fill="#fff" opacity=".18"')}
    ${rr(wx, wy, ww, wh, 3, 'fill="var(--tank)"')}${fill}${bolt}${lbl}`;
}
function solarEl(d, state, w, unit, bad) {
  const s = d.solar, x = s.x, y = s.y, wd = s.w, on = state === 'ok' && toW(w, unit) > 5, dx = 14, hg = 12;
  let cells = ''; for (let i = 1; i < 6; i++) { const px = x + wd * i / 6; cells += `<line x1="${px}" y1="${y - 2}" x2="${px - dx}" y2="${y - 2 - hg}"/>`; }
  const rot = s.rot ? `transform="rotate(${s.rot} ${x} ${y})"` : '';
  const lbl = state === 'off' ? (bad ? '–' : t('offline')) : `${nf(w)} ${esc(unit)}`;
  return `<g ${rot}><path d="M${x + 6} ${y} L${x + 6} ${y - 3} M${x + wd - 8} ${y} L${x + wd - 8} ${y - 3}" stroke="var(--metal)" stroke-width="3"/>
    <path d="M${x} ${y - 2} L${x + wd} ${y - 2} L${x + wd - dx} ${y - 2 - hg} L${x - dx} ${y - 2 - hg} Z" fill="${state === 'off' ? 'var(--cut-line)' : 'url(#gSolar)'}" stroke="var(--rim-2)" stroke-width="1.6" stroke-linejoin="round"/>
    <g stroke="rgba(255,255,255,.28)" stroke-width=".9">${cells}<line x1="${x - dx / 2}" y1="${y - 2 - hg / 2}" x2="${x + wd - dx / 2}" y2="${y - 2 - hg / 2}"/></g>
    ${on ? `<path d="M${x + wd * 0.16} ${y - 2} L${x + wd * 0.3} ${y - 2} L${x + wd * 0.3 - dx} ${y - 2 - hg} L${x + wd * 0.16 - dx} ${y - 2 - hg} Z" fill="#fff" opacity=".2"/>` : ''}
    <text class="scene-val" x="${x + wd / 2 - dx / 2}" y="${y - 2 - hg - 9}">${lbl}</text></g>`;
}
function solarSum() {
  const ks = ['solar', 'solar2'].filter((k) => st(k) !== 'none');
  const r = solarTotal(ks.map((k) => ({ st: st(k), v: val(k), unit: unitOf(k, 'W') })));
  const one = ks.length === 1 && r.st === 'ok', bad = ks.filter((k) => st(k) === 'bad');
  return { ...r, ks, bad, show: one ? val(ks[0]) : r.w, unit: one ? unitOf(ks[0], 'W') : 'W' };
}
function solarToday() {
  const ks = ['solarE', 'solar2E'].filter((k) => st(k) !== 'none'), ok = ks.filter((k) => st(k) === 'ok'), bad = ks.find((k) => st(k) === 'bad');
  if (!ks.length) return { st: 'none', txt: '' };
  if (bad) return { st: 'bad', k: bad, txt: t('badEnergy').replace('{}', esc(unitOf(bad, ''))) };
  if (!ok.length) return { st: 'off', k: ks[0], txt: t('today').replace('{}', t('offline')) };
  const e = ok.reduce((s, k) => s + toKWh(val(k), unitOf(k, '')), 0), wh = Math.abs(e) < 1;
  const v = wh ? nf(e * 1000) : nf(e, 1), unit = wh ? 'Wh' : 'kWh';
  return { st: 'ok', k: ok[0], val: v, unit, txt: t('today').replace('{}', `${v}${NB}${unit}`) };
}
const batW = () => powerW(val('power'), unitOf('power', 'W'), C.cfg.battery_voltage);
function sources() {
  const solar = solarTotal(['solar', 'solar2'].map((k) => ({ st: C.raw[k], v: val(k), unit: unitOf(k, 'W') })));
  const src = chargeSources({ ...C.raw, solar: solar.st },
    { ...C.v, power: batW(), solar: solar.w }, C.cfg.charger_min_power);
  if (src.charger === 'off' && C.cfg.offline === 'hide') src.charger = 'none';
  return src;
}
function srcText(src) {
  if (!src.batCharging) return '';
  if (src.solarActive && src.chargerActive) return t('viaBoth');
  if (src.solarActive) return t('viaSolar');
  if (src.chargerActive) return t('viaCharger');
  return src.unknown ? t('srcUnknown') : '';
}
const AL_COLOR = { armed: 'var(--c-ok)', arming: 'var(--c-bat-mid)', pending: 'var(--c-bat-mid)', disarming: 'var(--c-bat-mid)', triggered: 'var(--c-bat-low)' };
const alKind = () => (st('alarm') === 'ok' ? alarmKind(val('alarm')) : 'off');
function shieldEl(D) {
  const k = alKind(), c = AL_COLOR[k], x = D.x + D.w / 2 - 14, y = D.win.y + D.win.h + 10;
  const mark = k === 'armed' ? 'M9 12l2.2 2.2L15.5 10' : k === 'triggered' ? 'M12 8v4.5M12 15.6v.1' : '';
  return `<g class="${k === 'triggered' ? 'al-pulse' : ''}" transform="translate(${x} ${y}) scale(1.18)"><path d="${IC.shield.slice(9, -3)}" fill="${c || 'var(--body)'}" stroke="${c ? 'var(--body)' : 'var(--metal)'}" stroke-width="${c ? 1.6 : 2}" stroke-linejoin="round"/>${mark ? `<path d="${mark}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`;
}
function inletEl(d, active) {
  const { x, y } = d.inlet;
  return `${active ? `<path d="${d.cable}" fill="none" stroke="var(--tire)" stroke-width="3.5" stroke-linecap="round"/>` : ''}
    <circle cx="${x}" cy="${y}" r="8" fill="var(--body-shade)" stroke="var(--body-line)" stroke-width="1.2"/>
    <circle cx="${x}" cy="${y}" r="4.5" fill="${active ? 'var(--c-grid)' : 'var(--metal)'}"/>`;
}
function vehicleEl(d) {
  const fresh = st('fresh'), grey = st('grey'), bat = st('battery'), SO = solarSum(), sol = SO.st;
  const liOn = st('lightIn') === 'ok' && val('lightIn'), loOn = st('lightOut') === 'ok' && val('lightOut');
  const W = d.wheel, cy = 286 - W.r, src = sources();
  let s = `<ellipse cx="${(d.ext[0] + d.ext[1]) / 2}" cy="287" rx="${(d.ext[1] - d.ext[0]) / 2 + 8}" ry="6" fill="#000" opacity=".25" filter="url(#fSoft)"/>`;
  if (d.tow) s += towEl(d);
  if (d.popup) s += popupEl(d.popup);
  s += `<clipPath id="cBody"><path d="${d.body}"/></clipPath><path d="${d.body}" fill="url(#gBody)"/>
    <g clip-path="url(#cBody)">${rr(0, d.roofY, 900, 44, 0, 'fill="url(#gHi)"')}
      ${d.skirt ? `<path d="${d.skirt}" fill="url(#gSkirt)"/>` : ''}
      ${d.accent ? `<path d="${d.accent}" fill="none" stroke="var(--body-hi)" stroke-width="1.6"/>` : ''}
      ${d.rocker ? `<path d="${d.rocker}" fill="var(--plastic)"/>` : ''}
      ${d.molding ? `<path d="${d.molding}" fill="var(--plastic)" opacity=".85"/>` : ''}
      ${W.xs.map((x) => `<circle cx="${x}" cy="${cy}" r="${W.r + 6}" fill="var(--under)"/>`).join('')}
      ${d.cab && d.cab.seam ? `<path d="${d.cab.seam}" fill="none" stroke="var(--body-line)" stroke-width="1.1"/>` : ''}
    </g><path d="${d.body}" fill="none" stroke="var(--body-line)" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (d.rail) s += `<path d="${d.rail}" fill="none" stroke="var(--body-line)" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`;
  if (d.seams) s += `<path d="${d.seams}" fill="none" stroke="var(--body-line)" stroke-width="1.1" opacity=".75"/>`;
  (d.hatches || []).forEach((h) => { s += hatchEl(h); });
  (d.vents || []).forEach((g) => { s += ventEl(g); });
  (d.handles || []).forEach((g) => { s += rr(g.x, g.y, 16, 4, 2, 'fill="var(--frame)" opacity=".8"'); });
  if (d.awning) s += awningEl(d.awning);
  if (d.filler) s += `<circle cx="${d.filler.x}" cy="${d.filler.y}" r="6.5" fill="var(--body-shade)" stroke="var(--body-line)"/><circle cx="${d.filler.x}" cy="${d.filler.y}" r="3" fill="var(--c-water)" opacity=".75"/>`;
  if (d.frontWin) s += `<path d="${d.frontWin}" fill="url(#gGlass)" stroke="var(--frame)" stroke-width="2.5" stroke-linejoin="round"/>`;
  let i = 0; d.windows.forEach((w) => { s += windowEl(w, liOn, i++); });
  s += doorEl(d.door, liOn, i++);
  if (st('alarm') !== 'none') s += shieldEl(d.door);
  if (d.cab) {
    const K = d.cab;
    s += `<path d="${K.win}" fill="url(#gGlass)" stroke="var(--frame)" stroke-width="2.5" stroke-linejoin="round"/>`;
    if (K.wind) s += `<path d="${K.wind}" fill="url(#gGlass)" stroke="var(--frame)" stroke-width="2" stroke-linejoin="round"/>`;
    if (K.mirror) s += `<path d="${K.mirror}" fill="var(--plastic)"/>`;
    if (K.bumper) s += `<path d="${K.bumper}" fill="var(--plastic)"/>`;
    if (K.head) s += rr(K.head.x, K.head.y, K.head.w, K.head.h, 4, 'fill="#fff7dc" stroke="var(--frame)" stroke-width="1"');
    if (K.headPath) s += `<path d="${K.headPath}" fill="#fff7dc" stroke="var(--frame)" stroke-width="1" stroke-linejoin="round"/>`;
    if (K.ind) s += `<circle cx="${K.ind.x}" cy="${K.ind.y}" r="2.6" fill="#f0a63a"/>`;
  }
  if (d.rearBumper) s += `<path d="${d.rearBumper}" fill="var(--plastic)"/>`;
  (d.skylights || []).forEach((k) => { s += skylightEl(k, d.roofY); });
  const T = d.tail; s += rr(T.x, T.y, T.w, T.h, 2.5, 'fill="#d4443a"') + rr(T.x, T.y + 3, T.w, T.h * 0.3, 2, 'fill="#fff" opacity=".35"');
  if (d.marker) s += `<circle cx="${d.marker.x}" cy="${d.marker.y}" r="3" fill="#f0a63a"/>`;
  if (st('lightOut') !== 'none') {
    const L = d.lamp;
    if (loOn) s += `<path d="M${L.x - 4} ${L.y + 5} L${L.x + 4} ${L.y + 5} L${L.x + 96} 286 L${L.x - 96} 286 Z" fill="url(#gCone)"/><ellipse cx="${L.x}" cy="286" rx="100" ry="6" fill="var(--c-light)" opacity=".45"/>`;
    s += rr(L.x - 8, L.y, 16, 6, 3, `fill="${loOn ? '#ffe2a0' : 'var(--plastic)'}"`);
  }
  (d.cut || []).forEach((c, j) => { s += cutEl(c, j); });
  (d.wheelhouse || []).forEach((w) => { const yb = w.y + w.h; s += `<path d="M${w.x} ${yb} L${w.x} ${yb - 14} Q${w.x} ${w.y} ${w.x + w.w / 2} ${w.y} Q${w.x + w.w} ${w.y} ${w.x + w.w} ${yb - 14} L${w.x + w.w} ${yb} Z" fill="var(--cut-line)" opacity=".5"/>`; });
  const snow = (b) => `<g class="not-small" transform="translate(${b.x + b.w - 18} ${b.y + 3}) scale(.6)" fill="none" stroke="var(--c-cold)" stroke-width="2.6" stroke-linecap="round">${IC.snow}</g>`;
  if (fresh !== 'none') s += tankEl('Fresh', d.fresh, 'var(--c-water)', fresh === 'ok' ? pct('fresh') : 0, fresh, shortOf('fresh', t('shortFresh')), fresh === 'ok' && (val('fresh') <= 10 || !!frostOf('fresh'))) + (frostOf('fresh') ? snow(d.fresh) : '');
  if (d.grey && grey !== 'none') s += tankEl('Grey', d.grey, 'var(--c-grey)', grey === 'ok' ? pct('grey') : 0, grey, shortOf('grey', t('shortGrey')), grey === 'ok' && (val('grey') >= 85 || !!frostOf('grey'))) + (frostOf('grey') ? snow(d.grey) : '');
  const bottles = ['gas', 'gas2'].filter((k) => st(k) !== 'none');
  const gcx = d.gas.x + d.gas.w / 2, gw = 19;
  const gbox = bottles.length === 2 ? [{ ...d.gas, x: gcx - gw - 1.5, w: gw }, { ...d.gas, x: gcx + 1.5, w: gw }] : [d.gas];
  bottles.forEach((k, j) => { const g = st(k); s += gasEl(j + 1, gbox[j], g === 'ok' ? pct(k) : 0, g, g === 'ok' && val(k) <= 15); });
  if (src.charger !== 'none') s += inletEl(d, src.chargerActive);
  if (bat !== 'none') s += batEl(d.bat, bat === 'ok' ? pct('battery') : 0, bat, src.batCharging);
  if (sol !== 'none') s += solarEl(d, sol, sol === 'ok' ? SO.show : 0, SO.unit, SO.bad.length > 0);
  if (bat !== 'none' && src.batCharging) {
    if (src.solarActive) s += `<path class="flow" data-flow="solar" d="${d.flow}"/>`;
    if (src.chargerActive) s += `<path class="flow c" data-flow="charger" d="${d.cflow}"/>`;
  }
  W.xs.forEach((x) => { s += wheelEl(x, cy, W.r); });
  for (const fx of [d.flare, d.flareRear]) {
    if (fx) s += `<path d="M${fx - W.r - 8} ${cy + 1} A${W.r + 8} ${W.r + 8} 0 0 1 ${fx + W.r + 8} ${cy + 1}" fill="none" stroke="var(--plastic)" stroke-width="6" stroke-linecap="round"/>`;
  }
  return s;
}
function sceneSVG(hasTilt) {
  const d = C.d, a = visA();
  const [x0, y0, x1] = d.vb, vw = x1 - x0, vh = 345 - y0;
  const sc = (c, o) => `style="stop-color:${c}${o !== undefined ? `;stop-opacity:${o}` : ''}"`;
  return `<svg class="scene" data-vb="${vw}" viewBox="${x0} ${y0} ${vw} ${vh}" role="img" aria-label="${esc(t('sideView') + ': ' + d.name[C.lang])}"><defs>
    <linearGradient id="gBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--body)')}/><stop offset=".6" ${sc('var(--body)')}/><stop offset="1" ${sc('var(--body-shade)')}/></linearGradient>
    <linearGradient id="gHi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--body-hi)', 0.9)}/><stop offset="1" ${sc('var(--body-hi)', 0)}/></linearGradient>
    <linearGradient id="gSkirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--skirt)')}/><stop offset="1" ${sc('var(--skirt-2)')}/></linearGradient>
    <linearGradient id="gGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--glass-a)')}/><stop offset="1" ${sc('var(--glass-b)')}/></linearGradient>
    <linearGradient id="gWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6ad"/><stop offset="1" stop-color="#f3a243"/></linearGradient>
    <linearGradient id="gTint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--glass-b)')}/><stop offset="1" ${sc('var(--glass-b)', 0.4)}/></linearGradient>
    <linearGradient id="gCut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--cut-a)')}/><stop offset="1" ${sc('var(--cut-b)')}/></linearGradient>
    <linearGradient id="gCutShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="gLiquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <linearGradient id="gBat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c5560"/><stop offset="1" stop-color="#2b3239"/></linearGradient>
    <radialGradient id="gTire" cx=".5" cy=".5" r=".5"><stop offset=".62" ${sc('var(--tire-2)')}/><stop offset="1" ${sc('var(--tire)')}/></radialGradient>
    <radialGradient id="gRim" cx=".42" cy=".38" r=".7"><stop offset="0" ${sc('var(--rim)')}/><stop offset="1" ${sc('var(--rim-2)')}/></radialGradient>
    <linearGradient id="gSolar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b5688"/><stop offset="1" stop-color="#142c49"/></linearGradient>
    <linearGradient id="gCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--c-light)', 0.5)}/><stop offset="1" ${sc('var(--c-light)', 0.04)}/></linearGradient>
    <linearGradient id="gGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--ground)')}/><stop offset="1" ${sc('var(--ground)', 0)}/></linearGradient>
    <pattern id="pHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="8" style="fill:var(--tank-line)" opacity=".5"/></pattern>
    <filter id="fGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="fSoft" x="-10%" y="-300%" width="120%" height="700%"><feGaussianBlur stdDeviation="4"/></filter>
   </defs>
   ${hasTilt ? `<line x1="${x0}" y1="286" x2="${x1}" y2="286" stroke="var(--secondary-text-color)" stroke-width="1" stroke-dasharray="3 6" opacity=".55"/>` : ''}
   <g class="tilt" data-px="${d.pivot}" transform="rotate(${a} ${d.pivot} 286)">
     ${rr(x0 - 300, 286, vw + 600, 70, 0, 'fill="url(#gGround)"')}
     <line x1="${x0 - 300}" y1="286" x2="${x1 + 300}" y2="286" stroke="var(--ground-line)" stroke-width="2"/>
     ${vehicleEl(d)}
   </g></svg>`;
}
function rearSVG() {
  const k = C.cfg.vehicle;
  const body = k === 'caravan' ? '<rect x="28" y="16" width="64" height="50" rx="11" fill="var(--body)" stroke="var(--body-line)" stroke-width="2"/><rect x="40" y="26" width="40" height="15" rx="4" fill="var(--glass-b)"/>'
    : k === 'motorhome' ? '<rect x="28" y="8" width="64" height="58" rx="9" fill="var(--body)" stroke="var(--body-line)" stroke-width="2"/><rect x="40" y="20" width="40" height="15" rx="4" fill="var(--glass-b)"/>'
      : '<path d="M32 66 L32 26 Q33 12 48 12 L72 12 Q87 12 88 26 L88 66 Z" fill="var(--body)" stroke="var(--body-line)" stroke-width="2"/><rect x="42" y="22" width="36" height="15" rx="4" fill="var(--glass-b)"/>';
  return `<svg viewBox="0 0 120 90" aria-hidden="true"><line x1="0" y1="80" x2="120" y2="80" stroke="var(--secondary-text-color)" stroke-width="1.5" stroke-dasharray="3 5" opacity=".6"/>
    <g data-mini="roll" transform="rotate(${miniR()} 60 80)">${body}<rect x="34" y="64" width="11" height="16" rx="3" fill="var(--tire)"/><rect x="75" y="64" width="11" height="16" rx="3" fill="var(--tire)"/></g></svg>`;
}
function sideMiniSVG() {
  const d = C.d;
  return `<svg viewBox="0 0 800 330" aria-hidden="true"><line x1="0" y1="286" x2="800" y2="286" stroke="var(--secondary-text-color)" stroke-width="8" stroke-dasharray="14 24" opacity=".6"/>
   <g data-mini="pitch" data-px="${d.pivot}" transform="rotate(${miniP()} ${d.pivot} 286)"><path d="${d.body}" fill="var(--body)" stroke="var(--body-line)" stroke-width="10"/>
   ${d.tow ? `<path d="M${d.tow.from} ${d.bottom} L${d.tow.hitch} ${d.bottom}" stroke="var(--metal)" stroke-width="12"/><circle cx="${d.tow.jockey}" cy="270" r="16" fill="var(--tire)"/>` : ''}
   ${d.wheel.xs.map((x) => `<circle cx="${x}" cy="${286 - d.wheel.r}" r="${d.wheel.r + 4}" fill="var(--tire)"/>`).join('')}</g></svg>`;
}

const barOf = (p, c) => `<div class="t-b"><i style="width:${clamp(p, 0, 100)}%;background:${c}"></i></div>`;
const ownOf = (k) => { const m = /^(own|clim)(\d)$/.exec(k); return m ? C.cfg[m[1] === 'own' ? 'sensors' : 'climate'][+m[2]] : null; };
const miOf = (k) => { const o = ownOf(k), id = o ? o.entity : C.cfg.entities[CFG_OF[k]]; return id ? ` data-mi="${esc(id)}" role="button" tabindex="0"` : ''; };
const tIcon = (i) => (i[0] === '<' ? i : ic(i, 19));
function tile(k, icon, color, label, v, unit, bar, sub, subWarn) {
  return `<div class="tile" style="--c:${color}" data-tile="${k}"${miOf(k)}><span class="t-i">${tIcon(icon)}</span><span class="t-l">${label}</span><span class="t-v">${v}${unit ? `<small>${esc(unit)}</small>` : ''}</span>${sub ? `<span class="t-s${subWarn ? ' warn' : ''}" data-sub="${k}">${sub}</span>` : ''}${bar || ''}</div>`;
}
const offTile = (k, icon, label, sub) => `<div class="tile off" data-tile="${k}"${miOf(k)}><span class="t-i">${tIcon(icon)}</span><span class="t-l">${label}</span><span class="t-v">${t('offline')}</span>${sub ? `<span class="t-s" data-sub="${k}">${sub}</span>` : ''}</div>`;
const badTile = (k, icon, label, hint) => `<div class="tile off" data-tile="${k}"${miOf(k)}><span class="t-i">${tIcon(icon)}</span><span class="t-l">${label}</span><span class="t-v">${t('chkSensor')}</span><span class="t-s warn" data-sub="${k}">${hint}</span></div>`;
const badTxt = (k) => t('badPower').replace('{}', esc(unitOf(k, '')));
const signed = (v, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), d);
function tilesHTML() {
  const out = [];
  const b = st('battery'), p = st('power'), src = sources(), sTxt = srcText(src);
  if (b === 'none' && p === 'bad') out.push(badTile('power', 'battery', nameOf('battery'), badTxt('power')));
  else if (b === 'off' || (b === 'none' && p === 'off')) out.push(offTile(b === 'off' ? 'battery' : 'power', 'battery', nameOf('battery')));
  else if (b === 'ok') {
    const pw = p === 'ok' ? val('power') : null;
    const pu = unitOf('power', 'W'), unit = pw === null ? '%' : `% · ${signed(pw, /A/.test(pu) && Math.abs(pw) < 100 ? 1 : 0)} ${pu}`, w = pw === null ? 0 : batW();
    const sub = p === 'bad' ? badTxt('power') : [runTxt(), sTxt].filter(Boolean).join(' · ');
    out.push(tile('battery', 'battery', batColor(val('battery')), nameOf('battery') + (pw === null ? '' : ` · ${w > 5 ? t('charging') : w < -5 ? t('discharging') : t('idle')}`), nf(val('battery')), unit, barOf(val('battery'), batColor(val('battery'))), sub, src.unknown || p === 'bad'));
  } else if (p === 'ok') out.push(tile('power', 'battery', 'var(--c-bat)', nameOf('battery', t('power')), signed(val('power')), unitOf('power', 'W'), '', sTxt, src.unknown));
  const SO = solarSum(), SE = solarToday(), day = SE.txt ? `<span class="nw">${SE.txt}</span>` : '', dayBad = SE.st === 'bad',
    SN = twoSolar() ? t('solar') : nameOf(SE.k === 'solar2E' ? 'solar2' : 'solar');
  if (SO.st === 'off' && SO.bad.length) out.push(badTile(SO.bad[0], 'sun', SO.ks.length === 2 ? t('solar') : nameOf(SO.bad[0]), badTxt(SO.bad[0])));
  else if (SO.ks.length === 2) {
    const part = (k) => `<span class="nw">${nameOf(k)} ${st(k) === 'ok' ? `${nf(toW(val(k), unitOf(k, 'W')))}${NB}W` : st(k) === 'bad' ? t('badShort').replace('{}', esc(unitOf(k, ''))) : t('offline')}</span>`;
    if (SO.st === 'off') out.push(offTile('solar', 'sun', t('solar'), SE.st === 'ok' ? day : ''));
    else out.push(tile('solar', 'sun', 'var(--c-sun)', t('solar'), nf(SO.w), 'W', '', [...SO.ks.map(part), dayBad ? SE.txt : day].filter(Boolean).join(' · '), SO.bad.length > 0 || dayBad));
  } else if (SO.ks.length === 1) {
    const k = SO.ks[0];
    if (SO.st === 'off') out.push(offTile(k, 'sun', nameOf(k), SE.st === 'ok' ? day : ''));
    else out.push(tile(k, 'sun', 'var(--c-sun)', nameOf(k), nf(val(k)), unitOf(k, 'W'), '', dayBad ? SE.txt : day, dayBad));
  } else if (SE.st === 'ok') out.push(tile(SE.k, 'sun', 'var(--c-sun)', `${SN} ${t('today').replace('{}', '').trim()}`, SE.val, SE.unit));
  else if (dayBad) out.push(badTile(SE.k, 'sun', SN, SE.txt));
  else if (SE.st === 'off') out.push(offTile(SE.k, 'sun', SN));
  const cpBad = st('chargerPower') === 'bad';
  if (cpBad && st('charger') !== 'ok') out.push(badTile('chargerPower', 'plug', nameOf('charger'), badTxt('chargerPower')));
  else if (src.charger === 'off') out.push(offTile(C.cfg.entities.charger ? 'charger' : 'chargerPower', 'plug', nameOf('charger')));
  else if (src.charger === 'ok') {
    const cpOk = st('chargerPower') === 'ok', swOk = st('charger') === 'ok';
    const v = cpOk ? nf(val('chargerPower')) : (val('charger') ? t('on') : t('off'));
    const sub = cpBad ? badTxt('chargerPower') : src.chargerActive ? t('chCharging') : (swOk && val('charger') ? t(st('chargerPower') === 'off' ? 'chPowerOff' : 'chOnIdle') : (swOk ? t('off') : ''));
    out.push(tile(cpOk ? 'chargerPower' : 'charger', 'plug', 'var(--c-grid)', nameOf('charger'), v, cpOk ? unitOf('chargerPower', 'W') : '', '', sub, cpBad).replace(`data-tile="${cpOk ? 'chargerPower' : 'charger'}"`, 'data-tile="charger"'));
  }
  const f = st('fresh'), ff = frostOf('fresh');
  if (f === 'off') out.push(offTile('fresh', 'drop', nameOf('fresh')));
  else if (f === 'ok') { const c = val('fresh') <= 10 ? 'var(--c-warn)' : 'var(--c-water)'; out.push(tile('fresh', 'drop', c, nameOf('fresh'), nf(val('fresh')), '%', barOf(val('fresh'), c), ff ? frostTxt(ff) : '', true)); }
  const g = st('grey'), gf = frostOf('grey');
  if (g === 'off') out.push(offTile('grey', 'grey', nameOf('grey')));
  else if (g === 'ok') { const c = val('grey') >= 85 ? 'var(--c-warn)' : 'var(--c-grey)'; out.push(tile('grey', 'grey', c, nameOf('grey'), nf(val('grey')), '%', barOf(val('grey'), c), gf ? frostTxt(gf) : '', true)); }
  for (const k of ['gas', 'gas2']) {
    const ga = st(k);
    if (ga === 'off') out.push(offTile(k, 'gas', nameOf(k)));
    else if (ga === 'ok') { const c = val(k) <= 15 ? 'var(--c-warn)' : 'var(--c-gas)'; out.push(tile(k, 'gas', c, nameOf(k), nf(val(k)), '%', barOf(val(k), c))); }
  }
  const ti = st('tempIn'), hu = st('humIn'), humHigh = hu === 'ok' && val('humIn') >= C.cfg.humidity_max;
  const humVal = () => `${nf(val('humIn'))}${NB}${esc(unitOf('humIn', '%'))}`;
  if (ti === 'off') out.push(offTile('tempIn', 'temp', nameOf('tempIn')));
  else if (ti === 'ok') {
    const sub = hu === 'ok' ? (humHigh ? `${humVal()} · ${t('humHigh')}` : `${humVal()} ${nameOf('humIn')}`) : hu === 'off' ? `${nameOf('humIn')} ${t('offline')}` : '';
    out.push(tile('tempIn', 'temp', 'var(--c-temp)', nameOf('tempIn'), nf(val('tempIn'), 1), unitOf('tempIn', '°C'), '', sub, humHigh));
  }
  if (ti !== 'ok' && hu === 'off') out.push(offTile('humIn', 'hum', nameOf('humIn')));
  else if (ti !== 'ok' && hu === 'ok') out.push(tile('humIn', 'hum', humHigh ? 'var(--c-warn)' : 'var(--c-out)', nameOf('humIn'), nf(val('humIn')), unitOf('humIn', '%'), '', humHigh ? `${t('humHigh')}, ${t('airOut')}` : '', true));
  C.cfg.climate.forEach((w, i) => { const h = climateTile(w, i); if (h) out.push(h); });
  for (const [k, icon, c] of [['tempOut', 'temp', 'var(--c-out)'], ['tempFridge', 'fridge', 'var(--c-cold)'], ['tempFreezer', 'snow', 'var(--c-cold)']]) {
    const s = st(k);
    const lim = k === 'tempFridge' ? C.cfg.fridge_max : k === 'tempFreezer' ? C.cfg.freezer_max : null;
    const warm = s === 'ok' && lim !== null && degC(k) > lim;
    if (s === 'off') out.push(offTile(k, icon, nameOf(k)));
    else if (s === 'ok') out.push(tile(k, icon, warm ? 'var(--c-warn)' : c, nameOf(k), nf(val(k), 1), unitOf(k, '°C'), '', warm ? t('tooWarm') : '', warm));
  }
  C.cfg.sensors.forEach((w, i) => { const h = ownTile(w, i); if (h) out.push(h); });
  return out;
}
const OWN_ICON = { temperature: 'temp', humidity: 'hum', moisture: 'hum', battery: 'battery', voltage: 'battery', water: 'drop', volume_storage: 'drop', power: 'plug', current: 'plug', energy: 'plug', gas: 'gas',
  door: 'door', window: 'door', opening: 'door', garage_door: 'door' };
function limTxt(lim, w, unit) {
  if (!lim) return '';
  const low = lim === 'low', v = low ? w.min : w.max;
  return `${t(low ? 'tooLow' : 'tooHigh')} <span class="nw">(${t(low ? 'below' : 'above').replace('{}', `${nf(v, decimalsOf(v))}${unit ? NB + esc(unit) : ''}`)})</span>`;
}
function ownTile(w, i) {
  const k = 'own' + i, s = C.hass.states[w.entity], a = (s && s.attributes) || {};
  const icon = w.icon || a.icon, own = OWN_ICON[a.device_class] || 'gauge';
  const ico = icon && hasHaIcon() ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : own;
  const label = esc(w.name || a.friendly_name || w.entity);
  if (isOff(s)) return C.cfg.offline === 'hide' ? '' : offTile(k, ico, label);
  const n = numState(s.state);
  if (n === null) return tile(k, ico, 'var(--c-sw)', label, `<span class="tx">${esc(C.hass.formatEntityState ? C.hass.formatEntityState(s) : s.state)}</span>`, '');
  const reg = C.hass.entities && C.hass.entities[w.entity], d = decimalsOf(s.state, reg && reg.display_precision), unit = a.unit_of_measurement || '';
  const lim = limitOf(n, w.min, w.max), sub = limTxt(lim, w, unit);
  const c = lim ? 'var(--c-warn)' : 'var(--c-sw)';
  return tile(k, ico, c, label, nf(n, d), unit, unit === '%' && a.device_class !== 'humidity' ? barOf(n, c) : '', sub, true);
}
const CL_COLOR = { heat: 'var(--c-temp)', cool: 'var(--c-cold)', air: 'var(--c-sw)', off: 'var(--secondary-text-color)' };
function climateTile(w, i) {
  const k = 'clim' + i, s = C.hass.states[w.entity], a = (s && s.attributes) || {}, icon = w.icon || a.icon;
  const ico = (own) => (icon && hasHaIcon() ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : own), label = esc(w.name || a.friendly_name || w.entity);
  if (isOff(s)) return C.cfg.offline === 'hide' ? '' : offTile(k, ico('flame'), label);
  const I = climateInfo(s.state, a), us = C.hass.config && C.hass.config.unit_system, unit = (us && us.temperature) || '°C';
  const deg = (v) => nf(v, Math.min(1, decimalsOf(v))), want = I.lo === null ? '' : I.lo === I.hi ? deg(I.lo) : `${deg(I.lo)}–${deg(I.hi)}`;
  const mode = !I.on ? t('off') : I.act ? t('clA_' + I.act) : I.mode ? t('clM_' + I.mode) : esc(C.hass.formatEntityState ? C.hass.formatEntityState(s) : s.state);
  const look = [k, ico(I.tone === 'cool' ? 'snow' : 'flame'), CL_COLOR[I.tone], label];
  if (I.cur !== null) return tile(...look, nf(I.cur, 1), unit, '', [want && `<span class="nw">${t('clSet').replace('{}', want + NB + esc(unit))}</span>`, mode].filter(Boolean).join(' · '));
  return want ? tile(...look, want, unit, '', `${t('clSet').replace('{}', '').trim()} · ${mode}`) : tile(...look, `<span class="tx">${mode}</span>`, '');
}
const hasHaIcon = () => typeof customElements !== 'undefined' && !!customElements.get('ha-icon');
const actBtn = (attrs, c, on, dis, ico, label, sub, cls = '') => `<button class="act ${on ? 'on' : ''} ${dis ? 'dis' : ''}" style="--c:${c}" data-a="toggle" ${attrs} ${dis ? 'disabled' : ''} aria-pressed="${!!on}"><span class="a-i">${ico}</span><span class="a-t">${label}<small class="${cls}">${sub}</small></span></button>`;
function actsHTML() {
  const defs = [['pump', 'pump', 'var(--c-pump)'], ['lightIn', 'bulb', 'var(--c-light)'], ['lightOut', 'lamp', 'var(--c-light)'], ['charger', 'plug', 'var(--c-grid)']];
  const fixed = defs.map(([k, icon, c]) => {
    const s = st(k);
    if (s === 'none' || (k === 'charger' && !C.cfg.charger_toggle)) return '';
    const on = s === 'ok' && val(k);
    let sub = s === 'off' ? t('offline') : (on ? t('on') : t('off')), cls = '';
    if (k === 'pump' && s === 'ok' && st('fresh') === 'ok' && val('fresh') <= 5) { sub = t('tankLow'); cls = 'warn'; }
    return actBtn(`data-k="${k}" data-fid="act-${k}"`, c, on, s === 'off', ic(icon, 17), nameOf(k), sub, cls);
  }).join('');
  const haIcon = hasHaIcon();
  return fixed + C.cfg.switches.map((w, i) => {
    const s = C.hass.states[w.entity], off = isOff(s), a = (s && s.attributes) || {};
    if (off && C.cfg.offline === 'hide') return '';
    const on = !off && s.state === 'on', icon = w.icon || a.icon;
    const ico = icon && haIcon ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : ic('power', 17);
    return actBtn(`data-sw="${i}" data-fid="act-sw${i}"`, 'var(--c-sw)', on, off, ico, esc(w.name || a.friendly_name || w.entity), off ? t('offline') : on ? t('on') : t('off'));
  }).join('');
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const fname = (id) => { const s = C.hass.states[id]; return esc((s && s.attributes && s.attributes.friendly_name) || id); };
const alModeTxt = (m) => (AL_MODES.some((x) => x[0] === m) ? t('alM_' + m) : esc(m));
function alarmText(s) {
  const k = alarmKind(s);
  if (k === 'armed') return `${t('alArmed')} · ${alModeTxt(s.slice(6))}`;
  return k === 'other' ? esc(s) : t('alS_' + k);
}
const sensTxt = (a) => openSensors(a).map(([e, v]) => `${fname(e)} ${t(v === 'unavailable' ? 'alUnav' : 'alOpen')}`).join(', ');
const alBtn = (act, m, label, cls = '') => `<button class="ab ${cls}" data-a="al" data-act="${act}" data-m="${m}" data-fid="al-${act}-${m}">${label}</button>`;
function alarmHTML() {
  const s = st('alarm');
  if (s === 'none') return '';
  const head = (icon, main, sub) => `<div class="al-h"${miOf('alarm')}><span class="t-i">${ic(icon, 19)}</span><span class="al-t"><span class="t-l">${nameOf('alarm')}</span><b>${main}</b>${sub ? `<small>${sub}</small>` : ''}</span></div>`;
  if (s === 'off') return `<div class="al off">${head('shield', t('offline'))}</div>`;
  const a = C.al.a, sv = val('alarm'), k = alarmKind(sv), sens = openSensors(a), failed = k === 'disarmed' && sens.length > 0;
  const rem = k === 'arming' || k === 'pending' ? alarmRemaining(a.delay, C.al.lc, Date.now()) : null;
  const byp = k === 'armed' && Array.isArray(a.bypassed_sensors) ? a.bypassed_sensors.map(fname).join(', ') : '';
  const sub = [rem !== null ? t('alLeft').replace('{}', `<span data-cd>${mmss(rem)}</span>`) : '', a.changed_by ? t('alBy').replace('{}', esc(a.changed_by)) : '',
    byp ? t('alBypass').replace('{}', byp) : ''].filter(Boolean).join(' · ');
  const warn = failed ? `${t('alFailed')}: ${sensTxt(a)}` : (k === 'triggered' || k === 'pending') && sens.length ? t('alCause').replace('{}', sensTxt(a)) : '';
  let btns = '';
  if (C.cfg.alarm_controls) {
    const code = alarmNeedsCode(sv, a), modes = alarmModes(a.supported_features), b = [];
    if (k === 'disarmed') {
      modes.forEach((m) => b.push(alBtn('arm', m, t('alM_' + m))));
      const fm = failed && isAlarmo(a) && C.hass.services && C.hass.services.alarmo ? forceMode(C.alMode, modes) : null;
      if (fm) b.push(alBtn('force', fm, `${t('alForce')} · ${t('alM_' + fm)}`, 'warn'));
    } else if (k !== 'other' && k !== 'disarming') {
      b.push(code ? alBtn('disarm', '', t('alDisarm')) : `<button class="ab hold" data-hold="disarm" data-fid="al-hold">${t('alDisarm')}<small>${t('alHold')}</small></button>`);
    }
    if (b.length) btns = `<div class="al-b">${code ? `<input class="al-c" data-code type="password" ${a.code_format === 'number' ? 'inputmode="numeric" ' : ''}autocomplete="off" placeholder="${t('alCode')}" aria-label="${t('alCode')}" data-fid="al-code">` : ''}${b.join('')}</div>`;
  }
  const err = C.alErr ? `<div class="al-w">${t('alErr')}: ${esc(C.alErr)}</div>` : '';
  return `<div class="al k-${k}" style="--c:${AL_COLOR[k] || 'var(--secondary-text-color)'}">${head(k === 'armed' ? 'shieldOk' : k === 'triggered' ? 'shieldAl' : 'shield', alarmText(sv), sub)}${warn ? `<div class="al-w">${warn}</div>` : ''}${err}${btns}</div>`;
}
function alarmBanner() {
  if (alKind() !== 'triggered') return '';
  const by = openSensors(C.al.a).length ? t('alCause').replace('{}', sensTxt(C.al.a)) : '';
  return `<div class="lv-st" style="--pc:var(--c-bat-low)">${ic('shieldAl', 22)}<div>${t('alS_triggered')}${by ? `<small>${by}</small>` : ''}</div></div>`;
}
function overviewHTML(T, canSwitch) {
  const res = T.state === 'ok' ? calcNow(T) : null;
  const top = T.state === 'ok' ? `<div class="hero-top"><div class="ht-l">
      ${T.hasR ? `<div class="ht-v">${rearSVG()}<div><b>${sgn(T.roll)}°</b><small>${t('side')}</small></div></div>` : ''}
      ${T.hasP ? `<div class="ht-v"><div><b>${sgn(T.pitch)}°</b><small>${t('long')}</small></div></div>` : ''}
    </div>${canSwitch ? `<button class="pill" style="--pc:${res.level ? 'var(--c-ok)' : 'var(--c-warn)'}" data-a="view" data-v="level" data-fid="pill">${res.level ? t('pillOk') : t('pillNo')}</button>` : `<span class="pill" style="--pc:${res.level ? 'var(--c-ok)' : 'var(--c-warn)'};cursor:default">${res.level ? t('pillOk') : t('pillNo')}</span>`}</div>`
    : T.state === 'off' ? `<div class="hero-top"><div class="ht-l"></div><span class="pill" style="--pc:var(--secondary-text-color);cursor:default">${t('tiltOff')}</span></div>` : '';
  const tiles = tilesHTML(), acts = actsHTML(), al = alarmHTML();
  const note = t('approx') + (T.state === 'ok' ? ` · ${t('exag')}` : '');
  const lean = !al && (acts.match(/class="act /g) || []).length <= 5, n = tiles.length;
  const ov = `ov${n ? '' : ' solo'}${lean ? ' lean' : ''}${lean && n <= 7 ? ' few' : ''}${n > 12 ? ' many' : ''}`;
  return `<div class="${ov}"><div class="hero">${top}${sceneSVG(T.state === 'ok')}<div class="hero-note">${note}</div></div>${al}
    ${tiles.length ? `<div class="tiles">${tiles.join('')}</div>` : ''}
    ${acts ? `<div class="acts">${acts}</div>` : '<div class="cc-foot"></div>'}</div>
    ${(!tiles.length && !acts && !al && T.state === 'none') ? `<div class="cc-empty">${t('empty')}</div>` : ''}`;
}

function tilt() {
  const lv = C.cfg.leveling;
  let a = 'pitch', b = 'roll';
  if (lv.swap_axes) [a, b] = [b, a];
  const ra = C.raw[a] || 'none', rb = C.raw[b] || 'none';
  let state = 'none';
  if (ra === 'off' || rb === 'off') state = C.cfg.offline === 'hide' ? 'none' : 'off';
  else if (ra === 'ok' || rb === 'ok') state = 'ok';
  const raw = { pitch: C.raw.pitch === 'ok' ? toDegrees(C.v.pitch, C.unit.pitch) : 0, roll: C.raw.roll === 'ok' ? toDegrees(C.v.roll, C.unit.roll) : 0 };
  const cor = correctTilt(raw, lv);
  return { state, pitch: state === 'ok' && ra === 'ok' ? cor.pitch : 0, roll: state === 'ok' && rb === 'ok' ? cor.roll : 0, hasP: ra === 'ok', hasR: rb === 'ok' };
}
function calcNow(T) {
  const lv = C.cfg.leveling;
  return calcLeveling({ kind: C.cfg.vehicle === 'caravan' ? 'caravan' : 'wheels', pitch: T.pitch, roll: T.roll, track: lv.track, base: lv.base, tol: lv.tolerance });
}
function stepHint(v) { const s = nearestStep(v, C.cfg.leveling.steps); return s ? `${t('stepNo')} ${s.index} · ${nf(s.value)} cm` : ''; }
function bubbleSVG(ok) {
  const tolR = 16 + C.cfg.leveling.tolerance * BUB, cx = 120 + clamp(C.anim.r * BUB, -84, 84), cy = 120 + clamp(-C.anim.p * BUB, -84, 84);
  const col = ok ? 'var(--c-ok)' : 'var(--c-bat-mid)';
  return `<svg class="bubble" viewBox="0 0 240 240" role="img" aria-label="${t('bubble')}">
    <defs><radialGradient id="gVial" cx=".5" cy=".42" r=".62"><stop offset="0" style="stop-color:${col};stop-opacity:.09"/><stop offset="1" style="stop-color:${col};stop-opacity:.22"/></radialGradient>
    <radialGradient id="gBub" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" style="stop-color:${col}"/><stop offset="1" style="stop-color:${col}"/></radialGradient></defs>
    <circle cx="120" cy="120" r="104" fill="url(#gVial)" stroke="var(--divider-color)" stroke-width="2"/>
    <circle cx="120" cy="120" r="70" fill="none" stroke="var(--secondary-text-color)" stroke-opacity=".25"/>
    <line x1="16" y1="120" x2="224" y2="120" stroke="var(--secondary-text-color)" stroke-opacity=".28"/><line x1="120" y1="16" x2="120" y2="224" stroke="var(--secondary-text-color)" stroke-opacity=".28"/>
    <circle cx="120" cy="120" r="${tolR}" fill="none" stroke="var(--c-ok)" stroke-width="2.4"/>
    <circle class="bub" cx="${cx}" cy="${cy}" r="16" fill="url(#gBub)" stroke="${col}" stroke-opacity=".6"/>
    <text x="120" y="35" text-anchor="middle" font-size="12" fill="var(--secondary-text-color)">${t('front')}</text>
    <text x="30" y="124" text-anchor="middle" font-size="12" fill="var(--secondary-text-color)">${t('left')}</text>
    <text x="210" y="124" text-anchor="middle" font-size="12" fill="var(--secondary-text-color)">${t('right')}</text></svg>`;
}
function planSVG(res) {
  const d = C.d, car = res.kind === 'caravan';
  let s = '';
  const lab = (x, y, v, anchor) => v > 0 ? `<text class="p-val" x="${x}" y="${y}" text-anchor="${anchor}">${cm(v)}</text>` : `<text class="p-zero" x="${x}" y="${y}" text-anchor="${anchor}">0</text>`;
  const wedgeMark = (x, y, side) => side === 'l' ? `<path d="M${x} ${y - 16} L${x} ${y + 16} L${x - 13} ${y + 16} Z" fill="var(--c-warn)" opacity=".9"/>` : `<path d="M${x} ${y - 16} L${x} ${y + 16} L${x + 13} ${y + 16} Z" fill="var(--c-warn)" opacity=".9"/>`;
  const wheelR = (x, y) => `${rr(x, y - 22, 14, 44, 4, 'fill="var(--tire)"')}<path d="M${x + 2} ${y - 14} h10 M${x + 2} ${y - 5} h10 M${x + 2} ${y + 4} h10 M${x + 2} ${y + 13} h10" stroke="#fff" stroke-opacity=".13" stroke-width="2"/>`;
  const glass = 'fill="var(--glass-a)" opacity=".8"';
  if (car) {
    const ys = d.axles === 2 ? [240, 288] : [264];
    s += `<path d="M128 118 L160 42 L192 118" fill="none" stroke="var(--metal)" stroke-width="6" stroke-linejoin="round"/>
      ${rr(154, 58, 12, 22, 4, 'fill="var(--tire)"')}<circle cx="160" cy="38" r="7" fill="var(--plastic)"/>
      <path d="M134 120 L152 84 Q160 76 168 84 L186 120 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.2"/>`;
    ys.forEach((y) => { s += wheelR(86, y) + wheelR(220, y); });
    s += `<path d="M100 156 Q100 122 132 116 L188 116 Q220 122 220 156 L220 372 Q220 394 198 394 L122 394 Q100 394 100 372 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.5"/>
      <path d="M110 142 Q160 124 210 142" fill="none" stroke="var(--glass-a)" stroke-width="6" stroke-linecap="round" opacity=".85"/>
      ${rr(138, 172, 44, 32, 6, glass)}${rr(146, 318, 28, 22, 5, glass)}
      <path d="M104 186 L104 360" stroke="var(--body-line)" stroke-width="2" opacity=".5"/>`;
    const yc = (ys[0] + ys[ys.length - 1]) / 2;
    ys.forEach((y) => { if (res.side === 'left' && round5(res.wedge) > 0) s += wedgeMark(84, y, 'l'); if (res.side === 'right' && round5(res.wedge) > 0) s += wedgeMark(236, y, 'r'); });
    s += lab(66, yc, res.side === 'left' ? res.wedge : 0, 'end') + lab(254, yc, res.side === 'right' ? res.wedge : 0, 'start');
    if (res.nose && round5(res.noseCm) > 0) {
      const up = res.nose === 'raise';
      s += `<path d="${up ? 'M178 84 L178 58 M172 66 L178 56 L184 66' : 'M178 58 L178 84 M172 76 L178 86 L184 76'}" fill="none" stroke="var(--c-warn)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="p-val" x="192" y="72" text-anchor="start">${cm(res.noseCm)}</text>`;
    } else s += '<text class="p-zero" x="180" y="74" text-anchor="start">0</text>';
  } else {
    const yF = 104, yR = 318;
    s += wheelR(86, yF) + wheelR(220, yF) + wheelR(86, yR) + wheelR(220, yR);
    s += `<path d="M100 90 L220 90 L220 374 Q220 394 200 394 L120 394 Q100 394 100 374 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.5"/>
      <path d="M108 94 Q110 46 160 42 Q210 46 212 94 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.5"/>
      <path d="M114 98 Q160 84 206 98" fill="none" stroke="var(--glass-a)" stroke-width="8" stroke-linecap="round" opacity=".85"/>
      ${rr(90, 98, 10, 9, 2, 'fill="var(--plastic)"')}${rr(220, 98, 10, 9, 2, 'fill="var(--plastic)"')}
      ${rr(138, 160, 44, 30, 6, glass)}${rr(140, 300, 40, 28, 6, glass)}`;
    [[yF, 'fl', 'fr'], [yR, 'rl', 'rr']].forEach(([y, l, r]) => {
      if (round5(res.wheels[l]) > 0) s += wedgeMark(84, y, 'l');
      if (round5(res.wheels[r]) > 0) s += wedgeMark(236, y, 'r');
      s += lab(66, y, res.wheels[l], 'end') + lab(254, y, res.wheels[r], 'start');
    });
  }
  s += `<text class="p-lbl" x="160" y="20">${t('front')}</text>`;
  return `<svg class="plan" data-vb="320" viewBox="0 0 320 408" role="img" aria-label="${t('plan')}"><defs><linearGradient id="gPlan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--body-shade)"/><stop offset=".5" style="stop-color:var(--body)"/><stop offset="1" style="stop-color:var(--body-shade)"/></linearGradient></defs>${s}</svg>`;
}
function stepsHTML(res) {
  const li = []; let n = 1;
  const max = C.cfg.leveling.max_wedge;
  const row = (txt, v, sub, isOver) => `<li class="${isOver ? 'over' : ''}"><span class="n">${n++}</span><span class="tx">${txt}${sub ? `<small>${sub}</small>` : ''}</span><span class="val">${cm(v)}</span></li>`;
  const overTxt = () => `${t('over')} (${nf(max)} cm). ${t('overHint')}`;
  if (res.kind === 'caravan') {
    const two = C.d.axles === 2;
    if (res.side && round5(res.wedge) > 0) {
      const o = max > 0 && res.wedge > max;
      const txt = res.side === 'left' ? t(two ? 'wedgeL2' : 'wedgeL1') : t(two ? 'wedgeR2' : 'wedgeR1');
      li.push(row(txt, res.wedge, o ? overTxt() : stepHint(res.wedge), o));
    }
    if (res.nose && round5(res.noseCm) > 0) li.push(row(res.nose === 'raise' ? t('noseUp') : t('noseDown'), res.noseCm, li.length ? t('orderHint') : '', false));
  } else {
    const stay = [];
    ['fl', 'fr', 'rl', 'rr'].forEach((k) => {
      const v = res.wheels[k];
      if (round5(v) <= 0) { stay.push(t(k)); return; }
      const o = max > 0 && v > max;
      li.push(row(t(k), v, o ? overTxt() : stepHint(v), o));
    });
    if (li.length && stay.length) li.push(`<li><span class="n" style="color:var(--c-ok);background:color-mix(in srgb,var(--c-ok) 15%,transparent)">${ic('check', 14)}</span><span class="tx">${stay.join(', ')}</span><span class="val" style="font-size:13px;font-weight:400;color:var(--secondary-text-color)">${t('stays')}</span></li>`);
  }
  return li.length ? `<ol class="steps">${li.join('')}</ol>` : '';
}
const tickMem = new Map();
let tickLs = true;
const tickKey = (cfg) => `camper-card:departure:${cfg.vehicle}:${cfg.name || ''}`;
function readTicks(key) {
  let r = tickMem.get(key);
  if (tickLs) { try { r = JSON.parse(localStorage.getItem(key)); } catch (e) { if (!(e instanceof SyntaxError)) tickLs = false; } }
  return pruneTicks(r, Date.now());
}
function writeTicks(key, ticks) {
  tickMem.set(key, ticks);
  if (tickLs) { try { if (Object.keys(ticks).length) localStorage.setItem(key, JSON.stringify(ticks)); else localStorage.removeItem(key); } catch (e) { tickLs = false; } }
  window.dispatchEvent(new CustomEvent('camper-card-ticks'));
}
function stateTxt(s) {
  const n = numState(s.state), u = s.attributes && s.attributes.unit_of_measurement;
  if (n !== null) return `${nf(n, decimalsOf(s.state))}${u ? NB + u : ''}`;
  return C.hass.formatEntityState ? C.hass.formatEntityState(s) : s.state;
}
function depRows() {
  const D = C.cfg.departure, E = C.cfg.entities, own = new Set(D.items.map((i) => i.entity)), rows = [];
  if (D.auto) {
    for (const ck of ['pump', 'light_inside', 'light_outside']) {
      const k = ENTITY_KEYS[ck], r = C.raw[k];
      if (!E[ck] || own.has(E[ck])) continue;
      rows.push({ id: 'ent:' + E[ck], mi: E[ck], label: nameOf(k), res: r !== 'ok' ? 'unknown' : val(k) ? 'open' : 'ok', sub: r !== 'ok' ? '' : t(val(k) ? 'on' : 'off') });
    }
    const ids = [E.charger, E.charger_power].filter(Boolean);
    if (ids.length && !ids.some((x) => own.has(x))) {
      const on = (C.raw.charger === 'ok' && val('charger')) || (C.raw.chargerPower === 'ok' && val('chargerPower') >= Math.max(1, C.cfg.charger_min_power));
      const all = (!E.charger || C.raw.charger === 'ok') && (!E.charger_power || C.raw.chargerPower === 'ok');
      rows.push({ id: 'ent:' + ids[0], mi: ids[0], label: nameOf('charger'), res: on ? 'open' : all ? 'ok' : 'unknown', sub: on ? t('on') : all ? t('off') : C.raw.chargerPower === 'bad' ? badTxt('chargerPower') : '' });
    }
  }
  for (const w of D.items) {
    if (!w.entity) continue;
    const s = C.hass.states[w.entity], a = (s && s.attributes) || {}, off = isOff(s), txt = off ? '' : stateTxt(s), res = depCheck(w, s, txt);
    const lim = !off && res === 'open' && w.state === null && numState(s.state) !== null ? limTxt(limitOf(+s.state, w.min, w.max), w, a.unit_of_measurement || '') : '';
    rows.push({ id: 'ent:' + w.entity, mi: w.entity, label: esc(w.name || a.friendly_name || w.entity), res, off, sub: [esc(txt), lim].filter(Boolean).join(' · ') });
  }
  for (const r of rows) if (r.res === 'unknown') r.sub = [r.sub || t('offline'), t('dpSelf')].join(' · ');
  for (const id of D.standard) rows.push({ id: 'std:' + id, label: t('dpS_' + id), res: 'hand' });
  for (const w of D.items) if (!w.entity) rows.push({ id: 'own:' + w.name, label: esc(w.name), res: 'hand' });
  return rows;
}
function depHTML(rows) {
  const can = (r) => r.res === 'hand' || r.res === 'unknown', done = (r) => r.res === 'ok' || (can(r) && !!C.ticks[r.id]);
  const n = rows.length, open = rows.filter((r) => !done(r)).length;
  if (!n) return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:var(--secondary-text-color)">${ic('warn', 22)}<div>${t('dpEmpty')}</div></div></div>`;
  const row = (r, i) => {
    const d = done(r), body = `<span class="dp-m">${d ? ic('check', 16) : r.res === 'open' ? ic('warn', 16) : ''}</span><span class="dp-t">${r.label}${r.sub ? `<small>${r.sub}</small>` : ''}</span>`;
    const cls = `dp-r ${d ? 'ok' : r.res === 'open' ? 'open' : 'todo'}`;
    return can(r) ? `<button class="${cls}" role="checkbox" aria-checked="${d}" data-a="tick" data-i="${i}" data-fid="dp${i}">${body}</button>`
      : `<div class="${cls}" data-fid="dp${i}" data-mi="${esc(r.mi)}" role="button" tabindex="0">${body}</div>`;
  };
  const part = (title, f) => { const h = rows.map((r, i) => (f(r) ? row(r, i) : '')).join(''); return h ? `<div class="dp-g"><h4>${title}</h4><div class="dp-l">${h}</div></div>` : ''; };
  const head = open ? (open === 1 ? t('dpOpen1') : t('dpOpen').replace('{}', open)) : t('dpReady');
  return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:${open ? 'var(--c-warn)' : 'var(--c-ok)'}" role="status">${ic(open ? 'warn' : 'check', 22)}<div>${head}<small>${t('dpCount').replace('{}', n - open).replace('{n}', n)}</small></div></div>
    ${part(t('dpAuto'), (r) => r.res !== 'hand')}${part(t('dpHand'), (r) => r.res === 'hand')}
    ${Object.keys(C.ticks).length ? `<div class="al-b"><button class="ab" data-a="untick" data-fid="dp-reset">${t('dpReset')}</button></div>` : ''}
    <div class="lv-note">${t('dpNote')}</div></div>`;
}
function levelHTML(T) {
  if (T.state === 'none' && !C.cfg.entities.pitch && !C.cfg.entities.roll) return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:var(--secondary-text-color)">${ic('warn', 22)}<div>${t('noTilt')}</div></div></div>`;
  if (T.state !== 'ok') return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:var(--secondary-text-color)">${ic('warn', 22)}<div>${t('tiltOff')}<small>${t('tiltOffSub')}</small></div></div></div>`;
  const res = calcNow(T), ok = res.level, lv = C.cfg.leveling, tol = lv.tolerance, car = C.cfg.vehicle === 'caravan';
  const pTxt = Math.abs(T.pitch) <= tol ? t('flat') : T.pitch > 0 ? t(car ? 'noseHigh' : 'frontHigh') : t(car ? 'noseLow' : 'frontLow');
  const rTxt = Math.abs(T.roll) <= tol ? t('flat') : T.roll > 0 ? t('rightHigh') : t('leftHigh');
  const dims = `${t('dTrack')} ${nf(lv.track)} cm · ${car ? t(C.d.axles === 2 ? 'dBaseT' : 'dBase') : t('dWheel')} ${nf(lv.base)} cm${lv.defaults ? ` (${t('defaults')})` : ''}`;
  const partial = (T.hasP && T.hasR) ? '' : ` ${t('partial')}`;
  return `<div class="lv lv-w"><div class="lv-a">${alarmBanner()}
    <div class="lv-st" style="--pc:${ok ? 'var(--c-ok)' : 'var(--c-warn)'}">${ic(ok ? 'check' : 'warn', 22)}<div>${ok ? t('levelOk') : t('notLevel')}</div></div>
    ${stepsHTML(res)}</div>
    <div class="lv-g">
      <div class="box"><h4>${t('bubble')}</h4>${bubbleSVG(ok)}
        <div class="reads">
          <div class="read">${sideMiniSVG()}<div><b>${sgn(T.pitch)}°</b><small>${t('tl')}: ${pTxt}</small></div></div>
          <div class="read">${rearSVG()}<div><b>${sgn(T.roll)}°</b><small>${t('ts')}: ${rTxt}</small></div></div>
        </div></div>
      <div class="box"><h4>${t('plan')}</h4>${planSVG(res)}</div>
    </div>
    <div class="lv-note">${dims}. ${t('dir')}${car && !ok ? ' ' + t('jacks') : ''}${partial}</div>
  </div>`;
}

const wideCSS = (sc) => `
${sc} .ov{display:grid;grid-template-columns:minmax(0,1fr) minmax(368px,.8fr);grid-template-rows:minmax(0,1fr);grid-auto-rows:auto}
${sc} .ov>*{grid-column:1}
${sc} .ov>.hero{margin:0 0 8px 8px;display:flex;flex-direction:column}
${sc} .ov>.hero .scene{margin-top:auto}
${sc} .ov>.al{margin:0 0 8px 8px}
${sc} .ov>.acts{padding:0 0 8px 8px}
${sc} .ov>.acts .act{flex:1 1 156px;min-height:56px}
${sc} .ov>.tiles{grid-column:2;grid-row:1/span 3;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-auto-rows:auto;padding:0 8px 8px}
${sc} .ov>.tiles .tile{align-content:center}
${sc} .ov>.tiles .tile:last-child:nth-child(odd){grid-column:1/-1}
${sc} .ov.solo{grid-template-columns:minmax(0,1fr)}
${sc} .ov.solo>*{margin-right:8px}
${sc} .ov>.cc-foot{display:none}
${sc} .lv-w{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);grid-template-rows:auto 1fr}
${sc} .lv-w .lv-g{grid-column:2;grid-row:1/span 2;align-content:start}
${sc} .dp-l{grid-template-columns:repeat(3,minmax(0,1fr))}`;
const wideBigCSS = (sc) => `
${sc} .ov.lean:not(.solo){grid-template-columns:minmax(0,1fr) minmax(408px,.5fr)}
${sc} .ov .tile{grid-template-columns:40px minmax(0,1fr);padding:10px 13px}
${sc} .ov .t-i{width:40px;height:40px}
${sc} .ov .al-h{grid-template-columns:40px minmax(0,1fr)}
${sc} .ov .t-l{font-size:13px}
${sc} .ov .t-v{font-size:22px}
${sc} .ov .t-v small{font-size:13px}
${sc} .ov .t-s{font-size:12.5px}
${sc} .ov .a-t{font-size:14px}
${sc} .ov .a-t small{font-size:12.5px}
${sc} .seg button{padding:8px 16px;font-size:14px}
${sc} .bubble{max-width:280px}
${sc} .plan{max-width:320px}`;
const wideFewCSS = (sc) => `
${sc} .ov.few:not(.solo){grid-template-columns:minmax(0,1fr) minmax(250px,.3fr)}
${sc} .ov.few>.tiles{grid-template-columns:minmax(0,1fr)}`;
const wideManyCSS = (sc) => `
${sc} .ov.many>.tiles{grid-template-columns:repeat(3,minmax(0,1fr))}
${sc} .ov.many>.tiles .tile:last-child:nth-child(odd){grid-column:auto}
${sc} .ov.many{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}`;
const CSS = `
*,*::before,*::after{box-sizing:border-box}
:host{display:block;
  --c-water:#2a8ade;--c-grey:#7f8263;--c-gas:#db7f12;--c-bat:#2a9a57;--c-bat-mid:#d99a12;--c-bat-low:#d4443a;--c-sun:#d99e00;--c-grid:#6f58d6;--c-light:#ee9f2c;
  --c-pump:#1f88d0;--c-temp:#d9662a;--c-cold:#1b93b8;--c-ok:#23935a;--c-warn:#c9551f;--c-out:#4f7fa3;--c-sw:#1f9a8a;
  --scene-top:#e6eff6;--scene-bottom:#f5f7f8;--ground:#c3cbc2;--ground-line:#8a9389;
  --body:#fdfdfc;--body-shade:#e3e7ea;--body-line:#a5acb3;--body-hi:#ffffff;--skirt:#66707a;--skirt-2:#4c555e;
  --frame:#20262c;--glass-a:#4a5664;--glass-b:#1d242b;--cut-a:#d0d6db;--cut-b:#eceff2;--cut-line:#a7afb7;
  --tank:#f6f7f9;--tank-line:#949da6;--plastic:#343a41;--tire:#15181b;--tire-2:#3b4046;--rim:#eef0f2;--rim-2:#a7afb7;--metal:#8b949d;--under:#2b3137;
  --tent:#c9bca2;--tent-line:#a89a7f;--seg-bg:rgba(127,127,127,.14);--seg-on:var(--card-background-color,#fff)}
:host([dark]){
  --c-water:#4aa5f0;--c-grey:#a5a884;--c-gas:#f09a33;--c-bat:#45bd77;--c-bat-mid:#e8b234;--c-bat-low:#ef6a5e;--c-sun:#f2c230;--c-grid:#a493f5;--c-light:#ffbe5c;
  --c-pump:#4db3ee;--c-temp:#f0895a;--c-cold:#45bedd;--c-ok:#45bd77;--c-warn:#f0895a;--c-out:#86b4d6;--c-sw:#45c2b0;
  --scene-top:#1a222b;--scene-bottom:#15191e;--ground:#323c36;--ground-line:#5e6a61;
  --body:#525a63;--body-shade:#3b4249;--body-line:#6d7680;--body-hi:#687280;--skirt:#2b3137;--skirt-2:#1f2328;
  --frame:#0a0c0e;--glass-a:#25303a;--glass-b:#0c1014;--cut-a:#15191d;--cut-b:#20252a;--cut-line:#3d4650;
  --tank:#2b3138;--tank-line:#5c6670;--plastic:#16191c;--tire:#0a0c0e;--tire-2:#2b3035;--rim:#9aa2aa;--rim-2:#5f676f;--metal:#7c858e;--under:#0e1113;
  --tent:#6d6450;--tent-line:#8a7f68;--seg-bg:rgba(255,255,255,.08);--seg-on:rgba(255,255,255,.16)}
ha-card{display:block;overflow:hidden;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color);
  border-radius:var(--ha-card-border-radius,12px);border-width:var(--ha-card-border-width,1px);border-style:solid;border-color:var(--ha-card-border-color,var(--divider-color,#e0e0e0))}
.cc{container:card/inline-size;font-family:var(--ha-font-family-body,Roboto,"Segoe UI",system-ui,sans-serif)}
button{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
.cc-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px 10px}
.cc-name{font-size:17px;font-weight:500;letter-spacing:-.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.seg{display:inline-flex;background:var(--seg-bg);border-radius:10px;padding:2px;gap:2px;flex:none}
.seg button{appearance:none;border:0;background:transparent;border-radius:8px;padding:5px 11px;font-size:12.5px;cursor:pointer;color:var(--secondary-text-color);white-space:nowrap}
.seg button.on{background:var(--seg-on);color:var(--primary-text-color);box-shadow:0 1px 2px rgba(0,0,0,.14);font-weight:500}
@container card (max-width:399px){.cc-head{flex-wrap:wrap}.seg button{padding:5px 8px;font-size:12px}}
.hero{position:relative;margin:0 8px;border-radius:12px;background:linear-gradient(var(--scene-top),var(--scene-bottom));overflow:hidden}
.hero-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px 0}
.ht-l{display:flex;gap:12px;align-items:center;min-width:0}
.ht-v{display:flex;gap:6px;align-items:center}
.ht-v svg{width:34px;height:26px;flex:none}
.ht-v b{font-weight:500;font-variant-numeric:tabular-nums;font-size:14px;line-height:1.1;display:block}
.ht-v small{display:block;font-size:11px;color:var(--secondary-text-color);line-height:1.15}
.pill{appearance:none;border:0;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:500;cursor:pointer;display:inline-flex;gap:5px;align-items:center;white-space:nowrap;color:var(--pc);background:color-mix(in srgb,var(--pc) 15%,transparent)}
.scene{display:block;width:100%;height:auto}
.scene text{font-family:inherit}
.pct{font-size:calc(var(--k,1)*11.5px);font-weight:600;fill:var(--primary-text-color);text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:var(--tank);stroke-width:calc(var(--k,1)*2.6px);stroke-linejoin:round}
.scene-val{font-size:calc(var(--k,1)*12px);font-weight:600;fill:var(--primary-text-color);text-anchor:middle;paint-order:stroke;stroke:var(--scene-top);stroke-width:calc(var(--k,1)*3px);stroke-linejoin:round}
svg[data-small] .not-small{display:none}
svg:not([data-small]) .only-small{display:none}
.flow{fill:none;stroke:var(--c-sun);stroke-width:3;stroke-linecap:round;stroke-dasharray:1 9;animation:flow .9s linear infinite}
.flow.c{stroke:var(--c-grid)}
@keyframes flow{to{stroke-dashoffset:-10}}
.hero-note{position:absolute;left:10px;right:10px;bottom:5px;font-size:10.5px;color:var(--secondary-text-color);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tiles{display:flex;flex-wrap:wrap;gap:8px;padding:8px 8px 0}
.tile{--c:var(--secondary-text-color);flex:1 1 172px;display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:10px;align-items:center;align-content:start;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px;min-width:0}
.tile[data-mi]{cursor:pointer}
.tile[data-mi]:hover{background:color-mix(in srgb,var(--secondary-text-color) 7%,transparent)}
.t-i{grid-row:span 2;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
.t-i ha-icon{--mdc-icon-size:19px;display:flex}
.t-v .tx{font-size:15px}
.t-l{font-size:12px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}
.t-v{font-size:19px;font-weight:500;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis}
.t-v small{font-size:12px;font-weight:400;color:var(--secondary-text-color);margin-left:2px}
.t-s{grid-column:2;font-size:11.5px;color:var(--secondary-text-color);overflow:hidden;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3}
.t-s.warn{color:var(--c-warn)}
.nw{white-space:nowrap}
.t-b{grid-column:1/-1;height:4px;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden;margin-top:7px}
.t-b i{display:block;height:100%;border-radius:2px;background:var(--c);transition:width .3s}
.tile.off .t-i{color:var(--secondary-text-color);background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent)}
.tile.off .t-v{font-size:14px;font-weight:400;color:var(--secondary-text-color)}
.acts{display:flex;flex-wrap:wrap;gap:8px;padding:8px}
.act{--c:var(--secondary-text-color);flex:1 1 96px;appearance:none;background:transparent;text-align:left;display:flex;align-items:center;gap:9px;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px;cursor:pointer;min-width:0;min-height:52px}
@container card (max-width:519px){.act{flex-direction:column;align-items:flex-start;gap:6px;padding:9px}.a-t{font-size:12.5px}}
.act:hover{background:color-mix(in srgb,var(--secondary-text-color) 8%,transparent)}
.act .a-i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--secondary-text-color) 13%,transparent);color:var(--secondary-text-color)}
.act.on{background:color-mix(in srgb,var(--c) 13%,transparent);border-color:color-mix(in srgb,var(--c) 42%,transparent)}
.act.on .a-i{background:var(--c);color:var(--card-background-color,#fff)}
.act.dis{opacity:.6;cursor:default}
.a-i ha-icon{--mdc-icon-size:17px;display:flex}
.a-t{min-width:0;font-size:13px;line-height:1.2}
.a-t small{display:block;font-size:11.5px;color:var(--secondary-text-color)}
.a-t small.warn{color:var(--c-warn)}
.cc-empty{padding:12px 16px 16px;font-size:13px;color:var(--secondary-text-color);text-align:center}
.cc-foot{height:4px}
.lv{padding:0 8px 8px;display:grid;gap:8px}
.lv-a{display:grid;gap:8px;align-content:start;min-width:0}
.lv-st{--pc:var(--c-warn);display:flex;gap:9px;align-items:center;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--pc) 13%,transparent);font-weight:500;font-size:14px}
.lv-st svg{color:var(--pc);flex:none}
.lv-st small{display:block;font-weight:400;font-size:12px;color:var(--secondary-text-color)}
.lv-g{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
@container card (min-width:560px){.lv-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.box{border:1px solid var(--divider-color);border-radius:12px;padding:10px;min-width:0}
.box h4{margin:0 0 4px;font-size:12px;font-weight:500;color:var(--secondary-text-color)}
.bubble{display:block;width:100%;max-width:190px;margin:0 auto}
@container card (min-width:560px){.bubble{max-width:230px}}
.reads{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.read{display:flex;gap:8px;align-items:center;min-width:0}
.read svg{width:50px;height:36px;flex:none}
.read b{display:block;font-size:16px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1.15}
.read small{display:block;font-size:11px;color:var(--secondary-text-color);line-height:1.2}
.plan{display:block;width:100%;max-width:270px;margin:0 auto}
.plan text{font-family:inherit}
.p-val{font-size:calc(var(--k,1)*14px);font-weight:600;fill:var(--c-warn);dominant-baseline:central}
.p-zero{font-size:calc(var(--k,1)*12px);fill:var(--secondary-text-color);dominant-baseline:central}
.p-lbl{font-size:calc(var(--k,1)*11px);fill:var(--secondary-text-color);text-anchor:middle}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.steps li{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px}
.steps .n{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:600;color:var(--c-warn);background:color-mix(in srgb,var(--c-warn) 15%,transparent)}
.steps .tx{font-size:13.5px;line-height:1.25;min-width:0}
.steps .tx small{display:block;font-size:12px;color:var(--secondary-text-color)}
.steps .val{font-size:17px;font-weight:500;white-space:nowrap;font-variant-numeric:tabular-nums}
.steps li.over{border-color:color-mix(in srgb,var(--c-bat-low) 60%,transparent)}
.steps li.over .val{color:var(--c-bat-low)}
.dp-g h4{margin:4px 4px 6px;font-size:12px;font-weight:500;color:var(--secondary-text-color)}
.dp-l{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
@container card (min-width:560px){.dp-l{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.dp-r{appearance:none;background:transparent;font:inherit;color:inherit;text-align:left;width:100%;min-height:46px;display:grid;grid-template-columns:26px minmax(0,1fr);gap:11px;align-items:center;padding:7px 11px;border:1px solid var(--divider-color);border-radius:12px;cursor:pointer}
.dp-r:hover{background:color-mix(in srgb,var(--secondary-text-color) 7%,transparent)}
.dp-m{width:26px;height:26px;border-radius:50%;display:grid;place-items:center}
.dp-r[role="checkbox"] .dp-m{border-radius:8px;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--secondary-text-color) 60%,transparent)}
.dp-r.ok .dp-m{color:var(--c-ok);background:color-mix(in srgb,var(--c-ok) 18%,transparent)}
.dp-r[role="checkbox"].ok .dp-m{background:var(--c-ok);color:var(--card-background-color,#fff);box-shadow:none}
.dp-r.open{border-color:color-mix(in srgb,var(--c-warn) 50%,transparent)}
.dp-r.open .dp-m{color:var(--c-warn);background:color-mix(in srgb,var(--c-warn) 16%,transparent)}
.dp-t{font-size:14px;line-height:1.25;min-width:0;overflow-wrap:anywhere}
.dp-t small{display:block;font-size:12px;color:var(--secondary-text-color)}
.dp-r.open small{color:var(--c-warn)}
.lv-note{font-size:12px;color:var(--secondary-text-color);padding:2px 4px;line-height:1.35}
.al{--c:var(--secondary-text-color);margin:8px 8px 0;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px;display:grid;gap:8px}
.al-h{display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:10px;align-items:center;min-width:0}
.al-h[data-mi]{cursor:pointer}
.al-t{min-width:0}
.al-t b{display:block;font-size:16px;font-weight:500;line-height:1.25}
.al-t small{display:block;font-size:11.5px;color:var(--secondary-text-color);line-height:1.25;font-variant-numeric:tabular-nums}
.al.off b{font-size:14px;font-weight:400;color:var(--secondary-text-color)}
.al-w{font-size:12.5px;line-height:1.3;color:var(--c-warn)}
.al.k-triggered{border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
.al.k-triggered b{color:var(--c)}
.al.k-triggered .al-w{color:var(--primary-text-color)}
.al-b{display:flex;flex-wrap:wrap;gap:8px}
.ab{position:relative;overflow:hidden;flex:1 1 92px;appearance:none;min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;cursor:pointer;font-size:13px;font-weight:500;line-height:1.15}
.ab small{display:block;font-size:11px;font-weight:400;color:var(--secondary-text-color)}
.ab:hover{background:color-mix(in srgb,var(--secondary-text-color) 8%,transparent)}
.ab.warn{color:var(--c-warn);border-color:color-mix(in srgb,var(--c-warn) 50%,transparent)}
.hold{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.hold::after{content:"";position:absolute;left:0;bottom:0;height:4px;width:0;background:var(--c)}
.hold.holding::after{width:100%;transition:width ${HOLD_MS}ms linear}
.al-c{flex:1 1 92px;min-width:0;min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;color:inherit;font:inherit;font-size:15px}
.al-c.err{border-color:var(--c-warn)}
.al-pulse,.k-triggered .t-i{animation:pulse 1s ease-in-out infinite}
@keyframes pulse{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.flow,.al-pulse,.k-triggered .t-i{animation:none}.t-b i{transition:none}}
@media (orientation:landscape){
@container card (min-width:740px){${wideCSS('.la-auto')}
:host([panel]) .la-auto .ov:not(.solo){min-height:min(60cqw,calc(100vh - var(--header-height,56px) - 64px))}}
@container card (min-width:1000px){${wideBigCSS('.la-auto')}}
@container card (min-width:1160px){${wideManyCSS('.la-auto')}}}
@media (orientation:landscape) and (min-height:680px){@container card (min-width:900px){${wideFewCSS('.la-auto')}}}
@container card (min-width:640px){${wideCSS('.la-wide')}
:host([panel]) .la-wide .ov:not(.solo){min-height:min(60cqw,calc(100vh - var(--header-height,56px) - 64px))}}
@container card (min-width:1000px){${wideBigCSS('.la-wide')}}
@container card (min-width:1160px){${wideManyCSS('.la-wide')}}
@media (min-height:680px){@container card (min-width:900px){${wideFewCSS('.la-wide')}}}
`;

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-fid') || n.getAttribute('data-tile') || '' : '');
function morph(old, neu) {
  const a = Array.from(old.childNodes), b = Array.from(neu.childNodes);
  b.forEach((n, i) => {
    const o = a[i];
    if (!o) { old.appendChild(n); return; }
    if (o.nodeName !== n.nodeName || keyOf(o) !== keyOf(n)) { old.replaceChild(n, o); return; }
    if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
    const fit = o.hasAttribute('data-vb');
    for (const { name } of Array.from(o.attributes)) if (!n.hasAttribute(name) && !(fit && (name === 'style' || name === 'data-small'))) o.removeAttribute(name);
    for (const { name, value } of Array.from(n.attributes)) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
    morph(o, n);
  });
  for (let i = a.length - 1; i >= b.length; i--) old.removeChild(a[i]);
}

class CamperCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card><div class="cc"></div></ha-card>`;
    this._root = this.shadowRoot.querySelector('.cc');
    this._anim = { p: 0, r: 0 }; this._target = { p: 0, r: 0 }; this._ui = { view: 'overview' };
    this._raf = null; this._sig = ''; this._first = true;
    this.shadowRoot.addEventListener('click', (e) => this._onClick(e));
    this.shadowRoot.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const hb = e.target.closest && e.target.closest('[data-hold]');
      if (hb) { e.preventDefault(); if (!e.repeat) this._holdStart(hb); return; }
      if (e.target.closest && e.target.closest('[data-mi]')) { e.preventDefault(); this._onClick(e); }
    });
    this.shadowRoot.addEventListener('pointerdown', (e) => {
      const hb = e.target.closest && e.target.closest('[data-hold]');
      if (hb) { e.preventDefault(); this._holdStart(hb, e); return; }
      if (e.target.closest && e.target.closest('[data-a],[data-mi]')) this._pressStart();
    });
    this.shadowRoot.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('[data-hold]')) e.preventDefault(); });
    this.shadowRoot.addEventListener('focusout', () => { if (this._pend) setTimeout(() => this._flush(), 400); });
  }
  static getConfigElement() { return document.createElement('camper-card-editor'); }
  static getStubConfig() { return { vehicle: 'caravan', outline: 'caravan_round', entities: {} }; }
  setConfig(config) { this._config = normalizeConfig(config); this._sig = ''; this._render(); }
  set hass(h) {
    this._hass = h;
    if (!this._config) return;
    const sig = this._signature();
    if (sig !== this._sig) { this._sig = sig; if (this._busy()) this._pend = true; else this._render(); }
  }
  get hass() { return this._hass; }
  getCardSize() { return 7; }
  set layout(v) { this._layout = v; this.toggleAttribute('panel', v === 'panel'); }
  get layout() { return this._layout; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  connectedCallback() {
    if (!this._tkH) {
      this._tkH = (e) => { if (e && e.key && !e.key.startsWith('camper-card:departure:')) return; if (this._config && this._config.departure) { if (this._busy()) this._pend = true; else this._render(); } };
      window.addEventListener('storage', this._tkH); window.addEventListener('camper-card-ticks', this._tkH);
    }
    if (!this._ro && typeof ResizeObserver === 'function') { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
    this._render();
  }
  disconnectedCallback() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    clearInterval(this._cdT); this._cdT = null;
    clearTimeout(this._tkT); this._tkT = null;
    if (this._tkH) { window.removeEventListener('storage', this._tkH); window.removeEventListener('camper-card-ticks', this._tkH); this._tkH = null; }
    if (this._press) { clearTimeout(this._press.t); this._press = null; }
  }
  _signature() {
    const h = this._hass, c = this._config;
    const parts = [h.themes && h.themes.darkMode ? 'd' : 'l', (h.locale && h.locale.language) || h.language || ''];
    for (const id of Object.values(c.entities)) { const s = h.states[id]; parts.push(s ? `${s.state}|${(s.attributes && s.attributes.unit_of_measurement) || ''}` : '-'); }
    const al = c.entities.alarm && h.states[c.entities.alarm];
    if (al) { const a = al.attributes || {}; parts.push(JSON.stringify([a.open_sensors, a.bypassed_sensors, a.delay, a.changed_by, a.code_format, a.code_arm_required, a.supported_features, al.last_changed])); }
    for (const w of c.climate) {
      const s = h.states[w.entity], a = (s && s.attributes) || {};
      parts.push(s ? JSON.stringify([s.state, a.current_temperature, a.temperature, a.target_temp_low, a.target_temp_high, a.hvac_action, a.friendly_name, a.icon]) : '-');
    }
    for (const w of [...c.switches, ...c.sensors, ...(c.departure ? c.departure.items : [])]) {
      const s = w.entity && h.states[w.entity], a = (s && s.attributes) || {};
      parts.push(s ? `${s.state}|${a.friendly_name}|${a.icon}|${a.unit_of_measurement}` : '-');
    }
    return parts.join(';');
  }
  _render() {
    if (!this._config || !this._root) return;
    if (!this._hass) { this._root.innerHTML = ''; return; }
    this._pend = false;
    const cfg = this._config, hass = this._hass, data = readStates(hass, cfg);
    C = { cfg, hass, lang: langOf(hass, cfg), locale: (hass.locale && hass.locale.language) || hass.language || 'en', raw: data.st, v: data.v, unit: data.unit, al: data.al, alMode: this._ui.alMode, alErr: this._ui.alErr, anim: this._anim, d: V[cfg.outline] };
    this._al = data.al;
    const ci = this._root.querySelector('[data-code]'), code = ci ? ci.value : '';
    try {
      this.toggleAttribute('dark', !!(hass.themes && hass.themes.darkMode));
      const T = tilt();
      const only = { overview: 'overview', leveling: 'level', departure: 'dep' }[cfg.show] || null, ui = this._ui;
      if (only) ui.view = only;
      else if ((ui.view === 'level' && !cfg.entities.pitch && !cfg.entities.roll) || (ui.view === 'dep' && !cfg.departure)) ui.view = 'overview';
      this._target = { p: T.pitch, r: T.roll };
      if (this._first) { this._anim.p = T.pitch; this._anim.r = T.roll; this._first = false; }
      const ae = this.shadowRoot.activeElement, fid = ae && ae.dataset ? ae.dataset.fid : null;
      const tileId = ae && ae.dataset ? ae.dataset.tile : null;
      const name = cfg.name || TYPE_NAME[cfg.vehicle][C.lang];
      const v = !only && ui.view === 'level' && T.state === 'none' ? 'overview' : ui.view;
      const tabs = only ? [] : [['overview', 'v1', true], ['level', 'v2', T.state !== 'none'], ['dep', 'v3', !!cfg.departure]].filter((x) => x[2]);
      const seg = tabs.length > 1 ? `<div class="seg" role="tablist">${tabs.map(([k, f]) => `<button role="tab" aria-selected="${v === k}" class="${v === k ? 'on' : ''}" data-a="view" data-v="${k}" data-fid="${f}">${t(k)}</button>`).join('')}</div>` : '';
      this._dep = null; clearTimeout(this._tkT); this._tkT = null;
      if (v === 'dep') {
        C.ticks = readTicks(tickKey(cfg)); this._dep = depRows();
        const ts = Object.values(C.ticks);
        if (ts.length && this.isConnected) this._tkT = setTimeout(() => this._tkH && this._tkH(), Math.max(1000, Math.min(...ts) + TICK_MS - Date.now() + 500));
      }
      this._root.className = `cc la-${cfg.layout}`;
      const tpl = document.createElement('template');
      tpl.innerHTML = `<div class="cc-head"><div class="cc-name">${esc(name)}</div>${seg}</div>${v === 'level' ? levelHTML(T) : v === 'dep' ? depHTML(this._dep) : overviewHTML(T, !only)}`;
      morph(this._root, tpl.content);
      if (code) { const n = this._root.querySelector('[data-code]'); if (n && !n.value) n.value = code; }
      if (ae && !ae.isConnected) {
        const selector = fid ? `[data-fid="${fid}"]` : tileId ? `[data-tile="${tileId}"]` : null;
        const el = selector && this._root.querySelector(selector);
        if (el) el.focus({ preventScroll: true });
      }
    } finally { C = null; }
    this._fit();
    this._startAnim();
    this._countdown();
  }
  _busy() { const a = this.shadowRoot.activeElement; return !!this._hold || !!this._press || !!(a && a.dataset && a.dataset.code !== undefined); }
  _flush() { if (this._pend && !this._busy()) { this._pend = false; this._render(); } }
  _pressStart() {
    if (this._press) return;
    const evs = ['pointerup', 'pointercancel'];
    const end = () => {
      evs.forEach((n) => window.removeEventListener(n, end, true));
      if (!this._press) return;
      clearTimeout(this._press.t);
      this._press.t = setTimeout(() => { this._press = null; this._flush(); }, 350);
    };
    this._press = { t: setTimeout(end, 2000) };
    evs.forEach((n) => window.addEventListener(n, end, true));
  }
  _countdown() {
    clearInterval(this._cdT); this._cdT = null;
    if (!this._root.querySelector('[data-cd]')) return;
    this._cdT = setInterval(() => {
      const al = this._al, r = al ? alarmRemaining(al.a.delay, al.lc, Date.now()) : null;
      this._root.querySelectorAll('[data-cd]').forEach((e) => { e.textContent = mmss(r || 0); });
      if (!r) { clearInterval(this._cdT); this._cdT = null; }
    }, 1000);
  }
  _alarm(act, mode) {
    const id = this._config.entities.alarm, h = this._hass;
    if (!id || !h) return;
    const inp = this._root.querySelector('[data-code]'), code = inp ? inp.value.trim() : '';
    if (inp && !code) { inp.classList.add('err'); inp.focus(); return; }
    if (inp) inp.value = '';
    if (act === 'arm') this._ui.alMode = mode;
    this._ui.alErr = '';
    const [d, s, data] = alarmCall(id, act, mode, code);
    Promise.resolve(h.callService(d, s, data)).catch((e) => {
      this._ui.alErr = (e && e.message) || '?'; this._render();
      setTimeout(() => { this._ui.alErr = ''; this._render(); }, 8000);
    });
  }
  _holdStart(el, ev) {
    if (this._hold) return;
    el.classList.add('holding');
    const x = ev ? ev.clientX : 0, y = ev ? ev.clientY : 0;
    const evs = ['pointerup', 'pointercancel', 'keyup', 'blur'];
    const mv = (e) => { if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 24) end(); };
    const end = () => {
      clearTimeout(this._hold.t);
      evs.forEach((n) => window.removeEventListener(n, end)); window.removeEventListener('pointermove', mv);
      el.classList.remove('holding'); this._hold = null; this._flush();
    };
    this._hold = { t: setTimeout(() => { end(); this._alarm(el.dataset.hold, ''); }, HOLD_MS) };
    evs.forEach((n) => window.addEventListener(n, end)); if (ev) window.addEventListener('pointermove', mv);
  }
  _onClick(e) {
    const el = e.target.closest && e.target.closest('[data-a],[data-mi]');
    if (!el) return;
    if (el.dataset.a === 'view') { this._ui.view = el.dataset.v; this._render(); return; }
    if (el.dataset.a === 'tick' || el.dataset.a === 'untick') {
      const key = tickKey(this._config), tk = el.dataset.a === 'tick' ? readTicks(key) : {}, r = this._dep && this._dep[+el.dataset.i];
      if (el.dataset.a === 'tick') { if (!r) return; if (tk[r.id]) delete tk[r.id]; else tk[r.id] = Date.now(); }
      writeTicks(key, tk); this._render(); return;
    }
    if (el.dataset.a === 'al') { this._alarm(el.dataset.act, el.dataset.m); return; }
    if (el.dataset.a === 'toggle') {
      const sw = el.dataset.sw !== undefined ? this._config.switches[+el.dataset.sw] : null;
      const id = sw ? sw.entity : this._config.entities[CFG_OF[el.dataset.k]];
      if (id && this._hass) this._hass.callService('homeassistant', 'toggle', { entity_id: id });
      return;
    }
    if (el.dataset.mi) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: el.dataset.mi }, bubbles: true, composed: true }));
  }
  _fit() {
    this._root.querySelectorAll('svg[data-vb]').forEach((s) => {
      const w = s.clientWidth || s.getBoundingClientRect().width;
      if (!w) return;
      const k = +s.dataset.vb / w;
      s.style.setProperty('--k', k.toFixed(3));
      s.toggleAttribute('data-small', k > 1.7);
    });
  }
  _applyTilt() {
    const a = clamp(-this._anim.p * EX, -MAXA, MAXA);
    const g = this._root.querySelector('.tilt');
    if (g) {
      g.setAttribute('transform', `rotate(${a} ${g.dataset.px} 286)`);
      g.querySelectorAll('.counter').forEach((c) => c.setAttribute('transform', `rotate(${-a} ${c.dataset.cx} ${c.dataset.cy})`));
    }
    this._root.querySelectorAll('[data-mini="roll"]').forEach((m) => m.setAttribute('transform', `rotate(${clamp(-this._anim.r * EX, -14, 14)} 60 80)`));
    this._root.querySelectorAll('[data-mini="pitch"]').forEach((m) => m.setAttribute('transform', `rotate(${clamp(-this._anim.p * EX, -14, 14)} ${m.dataset.px} 286)`));
    const b = this._root.querySelector('.bub');
    if (b) { b.setAttribute('cx', 120 + clamp(this._anim.r * BUB, -84, 84)); b.setAttribute('cy', 120 + clamp(-this._anim.p * BUB, -84, 84)); }
  }
  _startAnim() {
    if (reducedMotion()) { this._anim.p = this._target.p; this._anim.r = this._target.r; this._applyTilt(); return; }
    if (!this._raf) this._raf = requestAnimationFrame(() => this._tick());
  }
  _tick() {
    const T = this._target, A = this._anim;
    A.p += (T.p - A.p) * 0.14; A.r += (T.r - A.r) * 0.14;
    const done = Math.abs(T.p - A.p) < 0.004 && Math.abs(T.r - A.r) < 0.004;
    if (done) { A.p = T.p; A.r = T.r; }
    this._applyTilt();
    this._raf = done ? null : requestAnimationFrame(() => this._tick());
  }
}
const CARD_VERSION = VERSION;

// ---- editor.js ----
const ENT_FIELDS = ['battery', 'battery_power', 'solar', 'solar2', 'solar_energy', 'solar2_energy', 'charger', 'charger_power', 'fresh', 'grey', 'gas', 'gas_availability', 'gas2', 'gas2_availability',
  'temp_inside', 'humidity_inside', 'temp_outside', 'temp_fridge', 'temp_freezer', 'pump', 'light_inside', 'light_outside', 'pitch', 'roll', 'alarm'];
const LV_FIELDS = ['track', 'base', 'max_wedge', 'steps', 'tolerance', 'invert_pitch', 'invert_roll', 'swap_axes', 'offset_pitch', 'offset_roll'];
const TOP_FIELDS = ['name', 'vehicle', 'outline', 'show', 'layout', 'offline', 'language', 'charger_min_power', 'charger_toggle', 'battery_capacity', 'battery_voltage',
  'frost_temp', 'humidity_max', 'fridge_max', 'freezer_max'];
const NAME_FIELDS = NAME_KEYS.map((k) => 'name_' + k);
const NUMERIC = { entity: { domain: ['sensor', 'input_number', 'number'] } };
const ONOFF = { entity: { domain: ['switch', 'light', 'input_boolean'] } };
const empty = (v) => v === undefined || v === null || v === '';
const SLOTS = Array.from({ length: MAX_SWITCHES }, (_, i) => i + 1);
const SN_SLOTS = Array.from({ length: MAX_SENSORS }, (_, i) => i + 1);
const CL_SLOTS = Array.from({ length: MAX_CLIMATE }, (_, i) => i + 1);
const LISTS = [['switches', 'sw', SLOTS, ['name', 'icon']], ['climate', 'cl', CL_SLOTS, ['name', 'icon']], ['sensors', 'sn', SN_SLOTS, ['name', 'icon', 'min', 'max']]];

const DP_SLOTS = Array.from({ length: MAX_DEPARTURE }, (_, i) => i + 1);
const DP_PROPS = ['name', 'state', 'min', 'max'];
const depObj = (cfg) => (cfg.departure && typeof cfg.departure === 'object' ? cfg.departure : {});
const depOf = (cfg) => normalizeConfig({ ...cfg, departure: { ...depObj(cfg), enabled: true } }).departure;
function departureOut(data, prev) {
  const b = {}, items = [], def = depOf({ ...(prev || {}), departure: true }).standard;
  if (Array.isArray(data.dp_standard)) { const l = DEP_IDS.filter((id) => data.dp_standard.includes(id)); if (l.join() !== def.join()) b.standard = l; }
  if (data.dp_auto === false) b.auto = false;
  for (const i of DP_SLOTS) {
    const o = {}, e = data['dp' + i];
    if (!empty(e)) o.entity = e;
    for (const q of e ? DP_PROPS : ['name']) { const v = data[`dp${i}_${q}`], w = typeof v === 'string' ? v.trim() : v; if (!empty(w)) o[q] = w; }
    if (Object.keys(o).length) items.push(o);
  }
  if (items.length) b.items = items;
  const any = Object.keys(b).length > 0;
  return data.dp_on ? (any ? b : true) : any ? { enabled: false, ...b } : undefined;
}

function flattenConfig(cfg) {
  const d = {};
  for (const k of TOP_FIELDS) if (!empty(cfg[k])) d[k] = cfg[k];
  for (const k of ENT_FIELDS) if (cfg.entities && !empty(cfg.entities[k])) d[k] = cfg.entities[k];
  for (const k of LV_FIELDS) if (cfg.leveling && !empty(cfg.leveling[k])) d[k] = Array.isArray(cfg.leveling[k]) ? cfg.leveling[k].join(', ') : cfg.leveling[k];
  for (const k of NAME_KEYS) if (cfg.names && !empty(cfg.names[k])) d['name_' + k] = cfg.names[k];
  if (empty(d.name_pump) && !empty(cfg.pump_name)) d.name_pump = cfg.pump_name;
  d.frost_warning = cfg.frost_warning !== false;
  d.alarm_controls = cfg.alarm_controls !== false;
  for (const [key, p, slots, props] of LISTS) (Array.isArray(cfg[key]) ? cfg[key] : key === 'climate' && cfg[key] ? [cfg[key]] : []).slice(0, slots.length).forEach((s, i) => {
    const o = typeof s === 'string' ? { entity: s } : s || {};
    if (empty(o.entity)) return;
    d[p + (i + 1)] = o.entity;
    for (const q of props) if (!empty(o[q])) d[`${p}${i + 1}_${q}`] = o[q];
  });
  d.dp_on = !!normalizeConfig(cfg).departure;
  if (d.dp_on || Object.keys(depObj(cfg)).length) {
    const D = depOf(cfg);
    d.dp_auto = D.auto; d.dp_standard = D.standard;
    D.items.forEach((o, i) => { if (o.entity) d['dp' + (i + 1)] = o.entity; for (const q of DP_PROPS) if (!empty(o[q])) d[`dp${i + 1}_${q}`] = o[q]; });
  }
  return d;
}
const OWN = new Set([...TOP_FIELDS, 'type', 'entities', 'leveling', 'names', 'switches', 'sensors', 'climate', 'departure', 'pump_name', 'frost_warning', 'alarm_controls']);
function unflattenConfig(data, prev) {
  const out = { type: (prev && prev.type) || 'custom:camper-card' };
  if (prev) for (const k of Object.keys(prev)) if (!OWN.has(k)) out[k] = prev[k];
  for (const k of TOP_FIELDS) if (!empty(data[k]) && data[k] !== false) out[k] = data[k];
  const ent = {}; for (const k of ENT_FIELDS) if (!empty(data[k])) ent[k] = data[k];
  const lv = {}; for (const k of LV_FIELDS) if (!empty(data[k]) && data[k] !== false) lv[k] = data[k];
  if (out.vehicle && (!out.outline || !V[out.outline] || V[out.outline].type !== out.vehicle)) out.outline = GROUPS[out.vehicle][0];
  out.entities = ent;
  if (Object.keys(lv).length) out.leveling = lv;
  const names = {}; for (const k of NAME_KEYS) if (typeof data['name_' + k] === 'string' && data['name_' + k].trim()) names[k] = data['name_' + k].trim();
  if (Object.keys(names).length) out.names = names;
  if (data.frost_warning === false) out.frost_warning = false;
  if (data.alarm_controls === false) out.alarm_controls = false;
  for (const [key, p, slots, props] of LISTS) {
    const l = [];
    for (const i of slots) {
      if (empty(data[p + i])) continue;
      const o = { entity: data[p + i] };
      for (const q of props) { const v = data[`${p}${i}_${q}`], w = typeof v === 'string' ? v.trim() : v; if (!empty(w)) o[q] = w; }
      l.push(o);
    }
    if (l.length) out[key] = l;
  }
  const dep = departureOut(data, prev);
  if (dep !== undefined) out.departure = dep;
  return out;
}

const listOf = (norm, key) => (key === 'departure' ? (norm.departure ? norm.departure.items : []) : norm[key]);
function moveItem(cfg, key, i, d) {
  const l = listOf(normalizeConfig(cfg), key).map((w) => Object.fromEntries(Object.entries(w).filter(([, v]) => !empty(v))));
  const j = i + d;
  if (!l[i] || !l[j]) return cfg;
  [l[i], l[j]] = [l[j], l[i]];
  const c = JSON.parse(JSON.stringify(cfg));
  return { ...c, [key]: key === 'departure' ? { ...depObj(c), items: l } : l };
}
const moveSwitch = (cfg, i, d) => moveItem(cfg, 'switches', i, d);

const EditorBase = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;
class CamperCardEditor extends EditorBase {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = { type: 'custom:camper-card' };
    this._built = false;
  }
  set hass(h) { const first = !this._hass; this._hass = h; if (this._form) this._form.hass = h; this._updateZero(); if (first) this._updateOrder(); }
  get hass() { return this._hass; }
  setConfig(config) { this._config = JSON.parse(JSON.stringify(config || {})); this._update(); }
  connectedCallback() { this._build(); }
  get _L() { const lang = langOf(this._hass, this._config); return (k) => STRINGS[lang][k] ?? STRINGS.en[k] ?? k; }
  get _lang() { return langOf(this._hass, this._config); }

  async _ensureForm() {
    if (customElements.get('ha-form')) return true;
    try {
      const helpers = window.loadCardHelpers ? await window.loadCardHelpers() : null;
      if (helpers) {
        const c = await helpers.createCardElement({ type: 'entities', entities: [] });
        if (c && c.constructor && c.constructor.getConfigElement) await c.constructor.getConfigElement();
      }
      await Promise.race([customElements.whenDefined('ha-form'), new Promise((r) => setTimeout(r, 3000))]);
    } catch (e) { /* Fallback unten */ }
    return !!customElements.get('ha-form');
  }
  async _build() {
    if (this._built) return;
    this._built = true;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block}
      .zero{margin-top:16px;padding:12px;border:1px solid var(--divider-color);border-radius:12px}
      .zero h3{margin:0 0 6px;font-size:14px;font-weight:500}
      .zero p{margin:4px 0;font-size:13px;color:var(--secondary-text-color)}
      .zero .now{color:var(--primary-text-color);font-variant-numeric:tabular-nums}
      .zero .btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
      .zero button{font:inherit;font-size:13px;padding:8px 12px;border-radius:8px;border:1px solid var(--divider-color);background:var(--secondary-background-color,transparent);color:var(--primary-text-color);cursor:pointer}
      .zero button.main{background:var(--primary-color);border-color:var(--primary-color);color:var(--text-primary-color,#fff)}
      .zero button:disabled{opacity:.5;cursor:default}
      .ord{display:flex;align-items:center;gap:8px;margin-top:6px}
      .ord span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
      .zero .ord button{padding:4px 12px}
      .warn{padding:12px;border-radius:8px;background:var(--warning-color,#ffa600);color:#000;font-size:13px}
    </style><div id="form"></div><div class="zero" id="order" data-l="switches" hidden></div><div class="zero" id="orderSn" data-l="sensors" hidden></div><div class="zero" id="orderCl" data-l="climate" hidden></div><div class="zero" id="orderDp" data-l="departure" hidden></div><div class="zero" id="zero"></div>`;
    this.shadowRoot.getElementById('zero').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'zero') this._setZero(); else if (b.dataset.a === 'reset') this._resetZero();
    });
    this.shadowRoot.querySelectorAll('[data-l]').forEach((box) => box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const next = moveItem(this._config, box.dataset.l, +b.dataset.i, b.dataset.a === 'up' ? -1 : 1);
      if (next !== this._config) { this._config = next; this._fire(next); this._update(); }
    }));
    this._updateZero();
    this._updateOrder();
    const ok = await this._ensureForm();
    const host = this.shadowRoot.getElementById('form');
    if (!ok) { host.innerHTML = `<div class="warn">${this._L('ed_no_form')}</div>`; return; }
    this._form = document.createElement('ha-form');
    this._form.computeLabel = (s) => this._label(s);
    this._form.computeHelper = (s) => this._helper(s);
    this._form.addEventListener('value-changed', (e) => {
      e.stopPropagation();
      const next = unflattenConfig(e.detail.value, this._config);
      this._config = next;
      this._fire(next);
      this._update();
    });
    host.appendChild(this._form);
    this._update();
  }
  _fire(config) { this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true })); }
  _label(s) {
    const L = this._L;
    if (s.name === 'base') {
      const c = this._norm();
      return L(c.vehicle === 'caravan' ? (V[c.outline].axles === 2 ? 'ed_base_tandem' : 'ed_base_caravan') : 'ed_base_wheels');
    }
    if (s.name.startsWith('name_')) { const k = s.name.slice(5); return k === 'gas2' ? `${L('gas')} 2` : k === 'solar2' ? `${L('solar')} 2` : L(ENTITY_KEYS[k]); }
    const m = /^(sw|sn|cl)(\d)(?:_(name|icon|min|max))?$/.exec(s.name);
    if (m) return `${L('ed_' + m[1])} ${m[2]}${m[3] ? `: ${L('ed_sw_' + m[3])}` : ''}`;
    const p = /^dp(\d+)(?:_(name|state|min|max))?$/.exec(s.name);
    if (p) return `${L('ed_dp')} ${p[1]}: ${L('ed_dp_' + (p[2] || 'entity'))}`;
    return s.title || L('ed_' + s.name);
  }
  _helper(s) {
    const L = this._L, c = this._norm();
    if (s.name === 'track') return `${L('ed_default_is')} ${DIMS[c.outline][0]} cm`;
    if (s.name === 'base') return `${L('ed_default_is')} ${DIMS[c.outline][1]} cm`;
    if (s.name === 'gas_availability' || s.name === 'gas2_availability') return L('ed_gas_help');
    if (s.name === NAME_FIELDS[0]) return L('ed_names_help');
    if (s.name === 'charger_toggle') return L('ed_charger_help');
    if (s.name === 'battery_capacity') return L('ed_capacity_help');
    if (s.name === 'frost_warning') return L('ed_frost_help');
    if (s.name === 'sw1') return L('ed_sw_help');
    if (s.name === 'sn1') return L('ed_sn_help');
    if (s.name === 'cl1') return L('ed_cl_help');
    if (['dp_on', 'dp_auto', 'dp_standard', 'dp1', 'dp1_name'].includes(s.name)) return L(`ed_${s.name}_help`);
    if (/^dp\d+_state$/.test(s.name)) return L('ed_dp_state_help');
    if (s.name === 'sn1_min') return L('ed_sn_min_help');
    if (s.name === 'battery_power') return L('ed_power_help');
    if (s.name === 'solar_energy') return L('ed_energy_help');
    if (s.name === 'fridge_max') return L('ed_fridge_help');
    if (s.name === 'alarm') return L('ed_alarm_help');
    if (s.name === 'solar2') return L('ed_solar2_help');
    if (s.name === 'show') return L('ed_show_help');
    if (s.name === 'layout') return L('ed_layout_help');
    return undefined;
  }
  _norm() { try { return normalizeConfig(this._config); } catch (e) { return normalizeConfig({}); } }
  _schema() {
    const L = this._L, lang = this._lang, c = this._norm();
    const sel = (opts) => ({ select: { mode: 'dropdown', options: opts } });
    const num = (min, max, step, unit) => ({ number: { min, max, step, mode: 'box', unit_of_measurement: unit } });
    const g = (name, schema, expanded = false) => ({ type: 'expandable', name, title: L('ed_' + name), flatten: true, expanded, schema });
    return [
      g('g_vehicle', [
        { name: 'name', selector: { text: {} } },
        { name: 'vehicle', selector: sel(Object.keys(GROUPS).map((k) => ({ value: k, label: TYPE_NAME[k][lang] }))) },
        { name: 'outline', selector: sel(GROUPS[c.vehicle].map((k) => ({ value: k, label: V[k].name[lang] }))) },
        { name: 'show', selector: sel(['all', 'overview', 'leveling', 'departure'].map((v) => ({ value: v, label: L('ed_show_' + v) }))) },
        { name: 'layout', selector: sel(['auto', 'wide', 'stacked'].map((v) => ({ value: v, label: L('ed_layout_' + v) }))) },
        { name: 'offline', selector: sel([{ value: 'grey', label: L('ed_offline_grey') }, { value: 'hide', label: L('ed_offline_hide') }]) },
        { name: 'language', selector: sel([{ value: 'auto', label: L('ed_lang_auto') }, { value: 'de', label: 'Deutsch' }, { value: 'en', label: 'English' }]) },
      ], true),
      g('g_energy', [
        { name: 'battery', selector: NUMERIC }, { name: 'battery_power', selector: NUMERIC }, { name: 'solar', selector: NUMERIC }, { name: 'solar2', selector: NUMERIC },
        { name: 'solar_energy', selector: NUMERIC }, ...(c.entities.solar2 || c.entities.solar2_energy ? [{ name: 'solar2_energy', selector: NUMERIC }] : []),
        { name: 'charger', selector: { entity: { domain: ['switch', 'input_boolean'] } } }, { name: 'charger_power', selector: NUMERIC },
        { name: 'charger_min_power', selector: num(0, 500, 1, 'W') }, { name: 'charger_toggle', selector: { boolean: {} } },
        { name: 'battery_capacity', selector: num(0, 2000, 1, 'Ah') }, { name: 'battery_voltage', selector: num(6, 60, 0.1, 'V') },
      ]),
      g('g_water', [
        { name: 'fresh', selector: NUMERIC },
        ...(c.vehicle === 'caravan' ? [] : [{ name: 'grey', selector: NUMERIC }]),
        { name: 'gas', selector: NUMERIC }, { name: 'gas_availability', selector: { entity: {} } },
        { name: 'gas2', selector: NUMERIC }, { name: 'gas2_availability', selector: { entity: {} } },
      ]),
      g('g_climate', [
        ...CL_SLOTS.slice(0, Math.min(MAX_CLIMATE, c.climate.length + 1)).flatMap((i) => [
          { name: `cl${i}`, selector: { entity: { domain: ['climate'] } } },
          ...(c.climate[i - 1] ? [{ name: `cl${i}_name`, selector: { text: {} } }, { name: `cl${i}_icon`, selector: { icon: {} } }] : []),
        ]),
        { name: 'temp_inside', selector: NUMERIC }, { name: 'humidity_inside', selector: NUMERIC }, { name: 'temp_outside', selector: NUMERIC },
        { name: 'temp_fridge', selector: NUMERIC }, { name: 'fridge_max', selector: num(-10, 30, 0.5, '°C') },
        { name: 'temp_freezer', selector: NUMERIC }, { name: 'freezer_max', selector: num(-40, 10, 0.5, '°C') },
        { name: 'humidity_max', selector: num(40, 100, 1, '%') },
        { name: 'frost_warning', selector: { boolean: {} } }, { name: 'frost_temp', selector: num(-10, 10, 0.5, '°C') },
      ]),
      g('g_switches', [
        { name: 'pump', selector: ONOFF },
        { name: 'light_inside', selector: ONOFF }, { name: 'light_outside', selector: ONOFF },
      ]),
      g('g_extra', SLOTS.slice(0, Math.min(MAX_SWITCHES, c.switches.length + 1)).flatMap((i) => [
        { name: `sw${i}`, selector: { entity: { domain: ['switch', 'light', 'input_boolean', 'fan'] } } },
        { name: `sw${i}_name`, selector: { text: {} } }, { name: `sw${i}_icon`, selector: { icon: {} } },
      ])),
      g('g_sensors', SN_SLOTS.slice(0, Math.min(MAX_SENSORS, c.sensors.length + 1)).flatMap((i) => [
        { name: `sn${i}`, selector: { entity: { domain: ['sensor', 'binary_sensor', 'input_number', 'number'] } } },
        { name: `sn${i}_name`, selector: { text: {} } }, { name: `sn${i}_icon`, selector: { icon: {} } },
        { name: `sn${i}_min`, selector: { number: { mode: 'box', step: 'any' } } }, { name: `sn${i}_max`, selector: { number: { mode: 'box', step: 'any' } } },
      ])),
      g('g_alarm', [
        { name: 'alarm', selector: { entity: { domain: ['alarm_control_panel'] } } }, { name: 'alarm_controls', selector: { boolean: {} } },
      ]),
      g('g_level', [
        { name: 'pitch', selector: NUMERIC }, { name: 'roll', selector: NUMERIC },
        { name: 'track', selector: num(50, 400, 1, 'cm') }, { name: 'base', selector: num(50, 1200, 1, 'cm') },
        { name: 'max_wedge', selector: num(0, 60, 0.5, 'cm') }, { name: 'steps', selector: { text: {} } },
        { name: 'tolerance', selector: num(0, 2, 0.1, '°') },
        { name: 'invert_pitch', selector: { boolean: {} } }, { name: 'invert_roll', selector: { boolean: {} } }, { name: 'swap_axes', selector: { boolean: {} } },
      ]),
      g('g_departure', [
        ...(c.show === 'departure' ? [] : [{ name: 'dp_on', selector: { boolean: {} } }]),
        ...(c.departure ? [
          { name: 'dp_standard', selector: { select: { multiple: true, mode: 'list', options: DEP_IDS.map((id) => ({ value: id, label: L('dpS_' + id) })) } } },
          { name: 'dp_auto', selector: { boolean: {} } },
          ...DP_SLOTS.slice(0, Math.min(MAX_DEPARTURE, c.departure.items.length + 1)).flatMap((i) => [
            { name: `dp${i}_name`, selector: { text: {} } }, { name: `dp${i}`, selector: { entity: {} } },
            ...((c.departure.items[i - 1] || {}).entity ? [{ name: `dp${i}_state`, selector: { text: {} } },
              { name: `dp${i}_min`, selector: { number: { mode: 'box', step: 'any' } } }, { name: `dp${i}_max`, selector: { number: { mode: 'box', step: 'any' } } }] : []),
          ]),
        ] : []),
      ]),
      g('g_names', NAME_FIELDS.filter((f) => !(f === 'name_grey' && c.vehicle === 'caravan')).map((f) => ({ name: f, selector: { text: {} } }))),
    ];
  }
  _update() {
    if (this._form) {
      this._form.hass = this._hass;
      const data = flattenConfig(this._config);
      if (!data.vehicle) data.vehicle = this._norm().vehicle;
      if (!data.outline) data.outline = this._norm().outline;
      if (!data.offline) data.offline = 'grey';
      if (!data.show) data.show = 'all';
      if (!data.layout) data.layout = 'auto';
      if (!data.language) data.language = 'auto';
      this._form.data = data;
      this._form.schema = this._schema();
    }
    this._updateZero();
    this._updateOrder();
  }
  _updateOrder() { if (this.shadowRoot) this.shadowRoot.querySelectorAll('[data-l]').forEach((box) => this._orderBox(box)); }
  _orderBox(box) {
    const L = this._L, key = box.dataset.l, sw = listOf(this._norm(), key), h = this._hass;
    box.hidden = sw.length < 2;
    if (box.hidden) { box.innerHTML = ''; return; }
    box.innerHTML = `<h3>${L({ sensors: 'ed_order_sn_title', climate: 'ed_order_cl_title', departure: 'ed_order_dp_title' }[key] || 'ed_order_title')}</h3><p>${L('ed_order_hint')}</p>${sw.map((w, i) => `<div class="ord"><span data-nm="${i}"></span>
      <button data-a="up" data-i="${i}" aria-label="${L('ed_up')}" title="${L('ed_up')}" ${i ? '' : 'disabled'}>↑</button>
      <button data-a="down" data-i="${i}" aria-label="${L('ed_down')}" title="${L('ed_down')}" ${i < sw.length - 1 ? '' : 'disabled'}>↓</button></div>`).join('')}`;
    box.querySelectorAll('[data-nm]').forEach((e) => {
      const w = sw[+e.dataset.nm], s = h && w.entity && h.states[w.entity];
      e.textContent = `${+e.dataset.nm + 1}. ${w.name || (s && s.attributes && s.attributes.friendly_name) || w.entity}`;
    });
  }
  _rawTilt() {
    const h = this._hass, e = (this._config && this._config.entities) || {};
    if (!h || (!e.pitch && !e.roll)) return null;
    const rd = (id) => { const s = id && h.states[id]; if (!s) return null; const n = parseFloat(s.state); return Number.isFinite(n) ? toDegrees(n, s.attributes && s.attributes.unit_of_measurement) : null; };
    const p = rd(e.pitch), r = rd(e.roll);
    if ((e.pitch && p === null) || (e.roll && r === null)) return null;
    const lv = this._norm().leveling;
    return correctTilt({ pitch: p || 0, roll: r || 0 }, { ...lv, offset_pitch: 0, offset_roll: 0 });
  }
  _updateZero() {
    const box = this.shadowRoot && this.shadowRoot.getElementById('zero');
    if (!box) return;
    const L = this._L, raw = this._rawTilt(), lv = this._norm().leveling;
    const f = (v) => new Intl.NumberFormat(this._lang === 'de' ? 'de-DE' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(v);
    const now = raw ? `${L('ed_pitch')} ${f(raw.pitch)}°, ${L('ed_roll')} ${f(raw.roll)}°` : '';
    const set = !!(lv.offset_pitch || lv.offset_roll), off = set ? `${f(lv.offset_pitch)}°, ${f(lv.offset_roll)}°` : '';
    const key = `${!!raw}|${set}|${this._lang}`;
    if (this._zk === key) {
      const n = box.querySelector('[data-n]'), o = box.querySelector('[data-o]');
      if (n) n.textContent = now; if (o) o.textContent = off;
      return;
    }
    this._zk = key;
    box.innerHTML = `<h3>${L('ed_zero_title')}</h3><p>${raw ? `${L('ed_zero_now')}: <span class="now" data-n>${now}</span>` : L('ed_zero_none')}</p>
      ${set ? `<p>${L('ed_zero_set')}: <span class="now" data-o>${off}</span></p>` : ''}<p>${L('ed_zero_hint')}</p>
      <div class="btns"><button class="main" data-a="zero" ${raw ? '' : 'disabled'}>${L('ed_zero')}</button>${set ? `<button data-a="reset">${L('ed_zero_reset')}</button>` : ''}</div>`;
  }
  _setZero() {
    const raw = this._rawTilt(); if (!raw) return;
    const next = JSON.parse(JSON.stringify(this._config));
    next.leveling = { ...(next.leveling || {}), offset_pitch: +raw.pitch.toFixed(3), offset_roll: +raw.roll.toFixed(3) };
    this._config = next; this._fire(next); this._update();
  }
  _resetZero() {
    const next = JSON.parse(JSON.stringify(this._config));
    if (next.leveling) { delete next.leveling.offset_pitch; delete next.leveling.offset_roll; if (!Object.keys(next.leveling).length) delete next.leveling; }
    this._config = next; this._fire(next); this._update();
  }
}

// ---- register.js ----
if (!customElements.get('camper-card')) customElements.define('camper-card', CamperCard);
if (!customElements.get('camper-card-editor')) customElements.define('camper-card-editor', CamperCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'camper-card')) {
  window.customCards.push({
    type: 'camper-card',
    name: 'Camper Card',
    description: 'Wohnwagen, Wohnmobil oder Camper Van mit Tanks, Batterie, Solar und Ausrichten. Caravan, motorhome or camper van with tanks, battery, solar and levelling.',
    preview: true,
  });
}
console.info(`%c CAMPER-CARD %c ${CARD_VERSION} `, 'color:#fff;background:#2a8ade;font-weight:600;border-radius:3px 0 0 3px', 'color:#2a8ade;background:#e6eff6;border-radius:0 3px 3px 0');
})();
