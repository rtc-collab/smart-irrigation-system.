// Component and team content. Taken from proposal sections 1.5, 3.2–3.4, 5 and the cover page.
// Icons are Lucide names used by components/page.js. No technical specs beyond the proposal.

export const COMPONENT_GROUPS = [
  {
    title: 'Controller',
    items: [
      {
        icon: 'Cpu',
        name: 'ESP32',
        role: 'Main controller. Reads both sensors, runs the control logic locally, and drives the actuator.',
        links: 'Connected to both JSN-SR04T sensors, the RTC, the MicroSD module, the communication module, the motor driver and the limit switches.',
      },
    ],
  },
  {
    title: 'Water Level Monitoring',
    items: [
      {
        icon: 'Waves',
        name: 'JSN-SR04T Ultrasonic Sensors (×2)',
        role: 'H1 measures the inlet channel level. H2 measures standing water depth in the rice field.',
        links: 'Trigger/echo on ESP32 GPIO. The echo line needs a level shifter or voltage divider because the module is 5 V and GPIO is 3.3 V.',
      },
    ],
  },
  {
    title: 'Data Logging and Timekeeping',
    items: [
      {
        icon: 'Clock',
        name: 'RTC DS3231',
        role: 'Provides date and time so each reading and operation is time-stamped.',
        links: 'I2C connection to the ESP32.',
      },
      {
        icon: 'HardDrive',
        name: 'MicroSD Module',
        role: 'Stores water level readings, diverter commands, actual positions, auto/manual status and fault codes locally.',
        links: 'SPI connection. Keeps records if the network is down.',
      },
    ],
  },
  {
    title: 'Communication',
    items: [
      {
        icon: 'Radio',
        name: 'LoRa or GSM/4G (choose one)',
        role: 'Sends telemetry to a gateway, server or dashboard. The final choice depends on site coverage.',
        links: 'SPI or UART, depending on module. Communication does not control the gate; local control keeps running without it.',
      },
    ],
  },
  {
    title: 'Actuator and Mechanical System',
    items: [
      {
        icon: 'Cog',
        name: 'DC Gearbox Motor or Linear Actuator',
        role: 'Moves the diverter plate between Position A and Position B. Size is decided after mechanical calculation.',
        links: 'Driven by the motor driver, which is commanded by the ESP32.',
      },
      {
        icon: 'CircuitBoard',
        name: 'Motor Driver',
        role: 'Sets direction and, if used, speed of the actuator.',
        links: 'Receives direction/PWM from the ESP32. Its power comes from a separate actuator supply.',
      },
      {
        icon: 'ToggleRight',
        name: 'Limit Switch (KY-003 magnet alternative)',
        role: 'Confirms the actual plate position at end A and end B. Mechanical switches are recommended for the first prototype.',
        links: 'Read by the ESP32. If the commanded position is not confirmed within the timeout, the system stops and logs a fault.',
      },
      {
        icon: 'GitBranch',
        name: 'Diverter Gate Structure',
        role: 'Branch channel, pivoting plate, shaft, bearings and seals that route flow to the rice field or bypass.',
        links: 'Moved by the actuator. Final geometry is set after field survey and hydraulic study.',
      },
    ],
  },
  {
    title: 'Power System',
    items: [
      {
        icon: 'Zap',
        name: 'Power Supply and Regulator',
        role: 'Supplies logic and actuator power.',
        links: 'Actuator supply is separated from logic supply. Ground is shared as the circuit design requires.',
      },
      {
        icon: 'ShieldCheck',
        name: 'Voltage Protection',
        role: 'Current and voltage protection for the power and driver circuits.',
        links: 'Sized to the actual motor current.',
      },
    ],
  },
];

export const TEAM = [
  { name: 'Maysahra Ramadani', nrp: '2036241032' },
  { name: 'Valerian Yassar Aghazy', nrp: '2036241034' },
];
