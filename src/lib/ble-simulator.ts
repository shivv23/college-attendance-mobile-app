/**
 * BLE Simulator for web
 * Uses localStorage events to simulate cross-device communication
 * In a real deployment, this would use Web Bluetooth API (limited support)
 * or a WebSocket/WebRTC signaling server
 */

export interface BLEAdvertisement {
  id: string;
  type: 'instructor' | 'student';
  localName: string;
  eid?: string;
  proof?: string;
  rssi: number; // Simulated signal strength
  timestamp: number;
  deviceId: string;
}

export interface ScanResult {
  advertisement: BLEAdvertisement;
  rssi: number;
}

type ScanCallback = (result: ScanResult) => void;

class BLESimulator {
  private readonly BROADCAST_KEY = 'attendco_ble_broadcast';
  private readonly SCAN_INTERVAL = 1000; // Scan every 1s
  private readonly ADVERTISEMENT_TTL = 30000; // Advertisements expire after 30s
  
  private isScanning = false;
  private isAdvertising = false;
  private scanCallback: ScanCallback | null = null;
  private scanInterval: number | null = null;
  private currentAdvertisement: BLEAdvertisement | null = null;
  private advertisingInterval: number | null = null;

  /**
   * Start scanning for BLE advertisements
   */
  startScanning(callback: ScanCallback, filter?: { type?: 'instructor' | 'student' }): void {
    if (this.isScanning) {
      this.stopScanning();
    }

    this.isScanning = true;
    this.scanCallback = callback;

    // Scan for existing advertisements in localStorage
    this.scanInterval = window.setInterval(() => {
      this.performScan(filter);
    }, this.SCAN_INTERVAL);

    // Perform immediate scan
    this.performScan(filter);
  }

  /**
   * Stop scanning
   */
  stopScanning(): void {
    this.isScanning = false;
    this.scanCallback = null;
    if (this.scanInterval !== null) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
  }

  /**
   * Start advertising
   */
  startAdvertising(
    type: 'instructor' | 'student',
    data: { eid?: string; proof?: string },
    deviceId: string
  ): void {
    if (this.isAdvertising) {
      this.stopAdvertising();
    }

    this.isAdvertising = true;

    const advertise = () => {
      const localName = type === 'instructor' 
        ? `ATTN i-${data.eid}` 
        : `ATTN s-${data.proof}`;

      this.currentAdvertisement = {
        id: crypto.randomUUID(),
        type,
        localName,
        eid: data.eid,
        proof: data.proof,
        rssi: this.simulateRSSI(),
        timestamp: Date.now(),
        deviceId
      };

      this.broadcast(this.currentAdvertisement);
    };

    // Advertise immediately and then every 2 seconds
    advertise();
    this.advertisingInterval = window.setInterval(advertise, 2000);
  }

  /**
   * Stop advertising
   */
  stopAdvertising(): void {
    this.isAdvertising = false;
    this.currentAdvertisement = null;
    if (this.advertisingInterval !== null) {
      clearInterval(this.advertisingInterval);
      this.advertisingInterval = null;
    }
  }

  /**
   * Update advertising data (for EID rotation)
   */
  updateAdvertisement(data: { eid?: string; proof?: string }): void {
    if (!this.isAdvertising || !this.currentAdvertisement) {
      return;
    }

    const localName = this.currentAdvertisement.type === 'instructor' 
      ? `ATTN i-${data.eid}` 
      : `ATTN s-${data.proof}`;

    this.currentAdvertisement = {
      ...this.currentAdvertisement,
      localName,
      eid: data.eid,
      proof: data.proof,
      timestamp: Date.now()
    };

    this.broadcast(this.currentAdvertisement);
  }

  /**
   * Perform a scan and invoke callback for matching advertisements
   */
  private performScan(filter?: { type?: 'instructor' | 'student' }): void {
    const broadcasts = this.getActiveBroadcasts();
    const now = Date.now();

    broadcasts.forEach(ad => {
      // Filter out our own advertisements
      if (this.currentAdvertisement && ad.deviceId === this.currentAdvertisement.deviceId) {
        return;
      }

      // Apply type filter
      if (filter?.type && ad.type !== filter.type) {
        return;
      }

      // Check if advertisement is still valid
      if (now - ad.timestamp > this.ADVERTISEMENT_TTL) {
        return;
      }

      // Invoke callback
      if (this.scanCallback) {
        this.scanCallback({
          advertisement: ad,
          rssi: ad.rssi
        });
      }
    });
  }

  /**
   * Broadcast advertisement to localStorage
   */
  private broadcast(advertisement: BLEAdvertisement): void {
    try {
      const broadcasts = this.getActiveBroadcasts();
      
      // Remove old advertisements from same device
      const filtered = broadcasts.filter(
        ad => ad.deviceId !== advertisement.deviceId || 
        (Date.now() - ad.timestamp) < this.ADVERTISEMENT_TTL
      );
      
      filtered.push(advertisement);
      
      // Keep only last 100 advertisements
      const recent = filtered.slice(-100);
      
      localStorage.setItem(this.BROADCAST_KEY, JSON.stringify(recent));
    } catch (error) {
      console.error('Failed to broadcast:', error);
    }
  }

  /**
   * Get active broadcasts from localStorage
   */
  private getActiveBroadcasts(): BLEAdvertisement[] {
    try {
      const data = localStorage.getItem(this.BROADCAST_KEY);
      if (!data) return [];
      
      const broadcasts: BLEAdvertisement[] = JSON.parse(data);
      const now = Date.now();
      
      // Filter out expired advertisements
      return broadcasts.filter(ad => (now - ad.timestamp) < this.ADVERTISEMENT_TTL);
    } catch (error) {
      console.error('Failed to get broadcasts:', error);
      return [];
    }
  }

  /**
   * Simulate RSSI (signal strength) between -90 and -50 dBm
   * Lower (more negative) = weaker signal
   * In a real app, this would come from actual BLE measurements
   */
  private simulateRSSI(): number {
    // Simulate most devices being in good range (-85 to -60)
    // with some variance
    return Math.floor(-85 + Math.random() * 25);
  }

  /**
   * Check if currently scanning
   */
  get scanning(): boolean {
    return this.isScanning;
  }

  /**
   * Check if currently advertising
   */
  get advertising(): boolean {
    return this.isAdvertising;
  }
}

export const bleSimulator = new BLESimulator();
