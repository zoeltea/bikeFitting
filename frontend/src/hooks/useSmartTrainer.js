import { useState, useRef, useCallback } from 'react';

const CYCLING_POWER_SERVICE = 0x1818;
const POWER_MEASUREMENT_CHAR = 0x2A63;

export function useSmartTrainer() {
  const [isConnected, setIsConnected] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [liveData, setLiveData] = useState({ power: 0, cadence: 0, timestamp: null });
  const [isRecording, setIsRecording] = useState(false);
  const [recordingData, setRecordingData] = useState([]);

  const deviceRef = useRef(null);
  const serverRef = useRef(null);
  const characteristicRef = useRef(null);
  const recordingStartRef = useRef(null);

  const parsePowerMeasurement = useCallback((value) => {
    const flags = value.getUint16(0, true);
    const power = value.getInt16(2, true);
    let cadence = null;

    // Check if pedal power balance is present (bit 1)
    const pedalPowerBalancePresent = flags & 0x01;
    let offset = 4;

    if (pedalPowerBalancePresent) {
      offset += 1;
    }

    // Check if accumulated energy is present (bit 4)
    const accumulatedEnergyPresent = flags & 0x10;
    if (accumulatedEnergyPresent) {
      offset += 2;
    }

    // Check if wheel revolution data is present (bit 5)
    const wheelRevolutionPresent = flags & 0x20;
    if (wheelRevolutionPresent) {
      offset += 6;
    }

    // Check if crank revolution data is present (bit 6)
    const crankRevolutionPresent = flags & 0x40;
    if (crankRevolutionPresent && offset + 2 <= value.byteLength) {
      const crankRevolution = value.getUint16(offset, true);
      const lastCrankEventTime = value.getUint16(offset + 2, true);
      // Cadence = (crank revolutions * 1024) / (last crank event time)
      // Simplified: just report raw values, cadence calculation done in display
      cadence = { revolutions: crankRevolution, eventTime: lastCrankEventTime };
    }

    return { power, cadence, flags };
  }, []);

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      alert('Web Bluetooth tidak didukung di browser ini. Gunakan Chrome atau Edge.');
      return;
    }

    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { services: [CYCLING_POWER_SERVICE] },
        ],
        optionalServices: [CYCLING_POWER_SERVICE],
      });

      setDeviceName(device.name || 'Smart Trainer');
      deviceRef.current = device;

      device.addEventListener('gattserverdisconnected', () => {
        setIsConnected(false);
        setDeviceName('');
        setLiveData({ power: 0, cadence: 0, timestamp: null });
        serverRef.current = null;
        characteristicRef.current = null;
      });

      const server = await device.gatt.connect();
      serverRef.current = server;

      const service = await server.getPrimaryService(CYCLING_POWER_SERVICE);
      const characteristic = await service.getCharacteristic(POWER_MEASUREMENT_CHAR);
      characteristicRef.current = characteristic;

      await characteristic.startNotifications();

      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const parsed = parsePowerMeasurement(event.target.value);
        const cadenceRpm = parsed.cadence
          ? Math.round((parsed.cadence.revolutions * 60 * 1024) / Math.max(parsed.cadence.eventTime, 1))
          : 0;

        setLiveData({
          power: parsed.power,
          cadence: cadenceRpm,
          timestamp: Date.now(),
        });
      });

      setIsConnected(true);
    } catch (err) {
      console.error('BLE connection error:', err);
      if (err.name !== 'NotFoundError') {
        alert('Gagal menghubungkan ke smart trainer: ' + err.message);
      }
    }
  }, [parsePowerMeasurement]);

  const disconnect = useCallback(async () => {
    if (characteristicRef.current) {
      try {
        await characteristicRef.current.stopNotifications();
      } catch (e) {}
    }
    if (deviceRef.current && deviceRef.current.gatt.connected) {
      deviceRef.current.gatt.disconnect();
    }
    deviceRef.current = null;
    serverRef.current = null;
    characteristicRef.current = null;
    setIsConnected(false);
    setDeviceName('');
    setLiveData({ power: 0, cadence: 0, timestamp: null });
  }, []);

  const startRecording = useCallback(() => {
    setRecordingData([]);
    recordingStartRef.current = Date.now();
    setIsRecording(true);
  }, []);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    recordingStartRef.current = null;
  }, []);

  const recordPoint = useCallback((data) => {
    if (!isRecording || !recordingStartRef.current) return;
    setRecordingData(prev => [...prev, {
      time: (Date.now() - recordingStartRef.current) / 1000,
      power: data.power,
      cadence: data.cadence,
      timestamp: data.timestamp,
    }]);
  }, [isRecording]);

  return {
    isConnected,
    deviceName,
    liveData,
    isRecording,
    recordingData,
    connect,
    disconnect,
    startRecording,
    stopRecording,
    recordPoint,
  };
}
