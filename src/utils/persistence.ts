import { Flow } from '../types/flow';

const STORAGE_KEYS = {
  FLOWS: 'flowBuilder:flows',
  FLOWS_VERSION: 'flowBuilder:version'
} as const;

const CURRENT_VERSION = '1.0.0';

interface StoredData {
  flows: Flow[];
  version: string;
  lastUpdated: string;
}

export class FlowPersistence {
  private static instance: FlowPersistence;

  private constructor() {}

  static getInstance(): FlowPersistence {
    if (!FlowPersistence.instance) {
      FlowPersistence.instance = new FlowPersistence();
    }
    return FlowPersistence.instance;
  }

  /**
   * Checks if localStorage is available
   */
  private isStorageAvailable(): boolean {
    try {
      const test = '__test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Migrates data if needed when version changes
   */
  private migrateData(data: any): StoredData {
    // Future version migrations would go here
    // For now, just ensure proper structure
    return {
      flows: Array.isArray(data.flows) ? data.flows : [],
      version: CURRENT_VERSION,
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Loads flows from localStorage
   */
  loadFlows(): Flow[] {
    if (!this.isStorageAvailable()) {
      console.warn('localStorage not available. Flows will not persist.');
      return [];
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FLOWS);
      if (!stored) {
        return [];
      }

      const parsed = JSON.parse(stored);
      const migrated = this.migrateData(parsed);
      
      // Convert date strings back to Date objects
      const flows: Flow[] = migrated.flows.map(flow => ({
        ...flow,
        createdAt: new Date(flow.createdAt),
        updatedAt: new Date(flow.updatedAt),
        versions: flow.versions.map(version => ({
          ...version,
          createdAt: new Date(version.createdAt)
        }))
      }));

      console.log(`Loaded ${flows.length} flows from localStorage`);
      return flows;
    } catch (error) {
      console.error('Error loading flows from localStorage:', error);
      // Clear corrupted data
      this.clearFlows();
      return [];
    }
  }

  /**
   * Saves flows to localStorage
   */
  saveFlows(flows: Flow[]): boolean {
    if (!this.isStorageAvailable()) {
      console.warn('localStorage not available. Flows will not persist.');
      return false;
    }

    try {
      const dataToStore: StoredData = {
        flows,
        version: CURRENT_VERSION,
        lastUpdated: new Date().toISOString()
      };

      localStorage.setItem(STORAGE_KEYS.FLOWS, JSON.stringify(dataToStore));
      console.log(`Saved ${flows.length} flows to localStorage`);
      return true;
    } catch (error) {
      console.error('Error saving flows to localStorage:', error);
      return false;
    }
  }

  /**
   * Saves a single flow (more efficient for updates)
   */
  saveFlow(flow: Flow): boolean {
    const flows = this.loadFlows();
    const existingIndex = flows.findIndex(f => f.id === flow.id);
    
    if (existingIndex >= 0) {
      flows[existingIndex] = flow;
    } else {
      flows.push(flow);
    }

    return this.saveFlows(flows);
  }

  /**
   * Deletes a flow by ID
   */
  deleteFlow(flowId: string): boolean {
    const flows = this.loadFlows();
    const filteredFlows = flows.filter(f => f.id !== flowId);
    
    if (filteredFlows.length !== flows.length) {
      return this.saveFlows(filteredFlows);
    }
    
    return true; // Flow didn't exist, but that's ok
  }

  /**
   * Clears all flows from localStorage
   */
  clearFlows(): boolean {
    if (!this.isStorageAvailable()) {
      return false;
    }

    try {
      localStorage.removeItem(STORAGE_KEYS.FLOWS);
      localStorage.removeItem(STORAGE_KEYS.FLOWS_VERSION);
      console.log('Cleared all flows from localStorage');
      return true;
    } catch (error) {
      console.error('Error clearing flows from localStorage:', error);
      return false;
    }
  }

  /**
   * Gets storage statistics
   */
  getStorageInfo(): { 
    totalFlows: number; 
    storageSize: number; 
    lastUpdated: string | null;
    version: string | null;
  } {
    const flows = this.loadFlows();
    let storageSize = 0;
    let lastUpdated = null;
    let version = null;

    if (this.isStorageAvailable()) {
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.FLOWS);
        if (stored) {
          storageSize = new Blob([stored]).size;
          const parsed = JSON.parse(stored);
          lastUpdated = parsed.lastUpdated;
          version = parsed.version;
        }
      } catch (error) {
        console.error('Error getting storage info:', error);
      }
    }

    return {
      totalFlows: flows.length,
      storageSize,
      lastUpdated,
      version
    };
  }

  /**
   * Exports flows as JSON for backup
   */
  exportFlows(): string {
    const flows = this.loadFlows();
    const exportData = {
      flows,
      exportedAt: new Date().toISOString(),
      version: CURRENT_VERSION
    };
    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Imports flows from JSON backup
   */
  importFlows(jsonData: string, merge: boolean = false): { success: boolean; message: string; imported: number } {
    try {
      const importData = JSON.parse(jsonData);
      
      if (!Array.isArray(importData.flows)) {
        return { success: false, message: 'Invalid import format', imported: 0 };
      }

      let flows = merge ? this.loadFlows() : [];
      const importedFlows = importData.flows;
      let importedCount = 0;

      importedFlows.forEach((importedFlow: any) => {
        if (importedFlow.id && importedFlow.name) {
          if (merge) {
            // Replace existing or add new
            const existingIndex = flows.findIndex(f => f.id === importedFlow.id);
            if (existingIndex >= 0) {
              flows[existingIndex] = importedFlow;
            } else {
              flows.push(importedFlow);
            }
          } else {
            flows.push(importedFlow);
          }
          importedCount++;
        }
      });

      const success = this.saveFlows(flows);
      return {
        success,
        message: success ? `Successfully imported ${importedCount} flows` : 'Failed to save imported flows',
        imported: importedCount
      };
    } catch (error) {
      return { 
        success: false, 
        message: `Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 
        imported: 0 
      };
    }
  }
}

// Export singleton instance
export const flowPersistence = FlowPersistence.getInstance();
