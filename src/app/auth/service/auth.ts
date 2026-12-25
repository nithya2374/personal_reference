import { Injectable } from '@angular/core';
/*import { HttpClient } from '@angular/common/http';*/
import { forkJoin, Observable, tap,of,map } from 'rxjs';

/*const API_URL        = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/user/';
const API_URL_ACCESS = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/access-control/';
const API_URL_ASSET  = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/assets/';
const API_URL_PART   = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/parts/';
const API_URL_USER   = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/user-management/';
const API_URL_PARAM  = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/parameters/';
const API_URL_ALARM  = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/alarm/';
const API_URL_MACHINE  = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/machines/';
const API_URL_ALERT  = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/alert-config/';
const API_URL_OEE  = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/oee/';
const API_URL_SHIFT = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/shift-action/';
const API_URL_DROPDOWN = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/parameter-dropdown/';
const API_URL_CONDITION = 'https://illimitably-seminivorous-erick.ngrok-free.dev/api/parameter-monitor/';*/


// ── Static admin credential — change these as needed ──
const STATIC_USERNAME = 'admin';
const STATIC_PASSWORD = 'admin123';

export interface AuthResponse {
  message?: string;
  error?: string;
  verified?: boolean;
  access_token?: string;
  refresh_token?: string;
  token?: string;
  allowed_pages?: string[];
  role?: string;
  permissions?: any;
}

export interface FilterOptions {
  machines: string[];
  parts: string[];
  shifts: any[];
  view_types?: string[];
}

export interface ShiftOption {
  name:  string;
  start_hour: number;
  end_hour:   number;
}

export interface DashboardRequest {
  action:       'view';
  machine:     string;
  shift:       string;
  part:        string;
}

export interface DashboardResponse {
  meta:     DashboardMeta;
  cards:    DashboardCards;
  charts:   DashboardCharts;
  downtime: DowntimeRecord[];
}

export interface DashboardMeta {
  shift:       string;
  shift_start: string;
  shift_end:   string;
  date_filter: string;
}

export interface DashboardCards {
  total_produced: number;
  accepted:       number;
  rejected:       number;
  uptime:         number;
  downtime:       number;
}

export interface DashboardCharts {
  availability: number;
  performance:  number;
  quality:      number;
  oee:          number;
}

export interface DowntimeRecord {
  id:           number;
  machine_name: string;
  start_time:   string;
  end_time:     string;
  duration:     number;
  alarm_type:   string | null;
  alarm_code:   string | null;
}

export interface UpdateDowntimeRequest {
  action:      'edit';
  id:          number;
  start_time?: string;
  end_time?:   string;
  duration?:   number;
  alarm_id?:   number;
}

export interface UpdateResponse {
  message: string;
}

export interface ConditionRequest {
  machine:   string;
  parameter: string;
  shift:     string;
  date:      string;  // 'YYYY-MM-DD'
}

export interface ChartPoint {
  time:  string;  // '08:00'
  value: number;  // 45.5
}

export interface Violation {
  time:           string;  // '08:00 AM'
  violation_type: string;  // 'Upper Limit'
  actual_value:   number;
  limit:          number;
  indicator:      string;  // '↑' or '↓'
}

export interface ConditionResponse {
  parameter: {
    name:        string;
    unit:        string;
    upper_limit: number;
    lower_limit: number;
  };
  highest_value: number;
  lowest_value:  number;
  chart:         ChartPoint[];
  violations:    Violation[];
}

@Injectable({
  providedIn: 'root',
})

export class Auth {
 
 constructor( /*private http: HttpClient */) {}

  private get localStorageAvailable(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  private storageGet(key: string): string | null {
    return this.localStorageAvailable ? window.localStorage.getItem(key) : null;
  }

  private storageSet(key: string, value: string): void {
    if (this.localStorageAvailable) {
      window.localStorage.setItem(key, value);
    }
  }

  private storageRemove(key: string): void {
    if (this.localStorageAvailable) {
      window.localStorage.removeItem(key);
    }
  }

  private storageClear(): void {
    if (this.localStorageAvailable) {
      window.localStorage.clear();
    }
  }

  private getStoredToken(): string | null {
    const currentToken = this.storageGet('access_token');
    if (currentToken && currentToken !== 'undefined' && currentToken !== 'null') {
      return currentToken;
    }

    const legacyToken = this.storageGet('token');
    if (legacyToken && legacyToken !== 'undefined' && legacyToken !== 'null') {
      this.storageSet('access_token', legacyToken);
      this.storageRemove('token');
      return legacyToken;
    }

    return null;
  }

  getToken(): string | null {
    return this.getStoredToken();
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token && token !== 'undefined' && token !== 'null';
  }

 /* private authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }*/

  register(data:{
    username: string;
    password: string;
    name: string;
    phone_number: string;
    employee_id: string;
    email: string;
    }): Observable <AuthResponse>{
       /*return this.http.post<AuthResponse>(API_URL,{
           action: 'register',
           ...data
       });*/
      return of({ message: 'Registered successfully' });
  }

  login(data:{
    username:string;
    password:string;
    }):Observable<AuthResponse>{
       this.storageClear();

       // ── Check against static credential ──
      if (data.username !== STATIC_USERNAME || data.password !== STATIC_PASSWORD) {
        return of({ error: 'Invalid username or password.' });
      }
 
      // ── Valid — set session ──
     this.storageSet('access_token',  'static-mock-token');
     this.storageSet('role',          'admin');
     this.storageSet('permissions',   JSON.stringify('ALL_ACCESS'));
     this.storageSet('allowed_pages', JSON.stringify(['OEE Monitoring', 'Condition Monitoring', 'Settings']));
 
     return of({
      access_token:  'static-mock-token',
      role:          'admin',
      permissions:   'ALL_ACCESS',
      allowed_pages: ['OEE Monitoring', 'Condition Monitoring', 'Settings'],
      message:       'Login successful'
    });
 

    /*-----Backend mode------
     return this.http.post<AuthResponse>(API_URL,{ 
      action:'login',
      ...data
    }).pipe(tap( (res:AuthResponse) => {
        const token = res.access_token ?? res.token ?? null;

        if (token) {
          this.storageSet('access_token', token);
        }

        if (res.refresh_token) {
          this.storageSet('refresh_token', res.refresh_token);
        }

        this.storageSet('permissions', JSON.stringify(res.permissions || []));
        this.storageSet('role', res.role ?? '');
        this.storageSet('allowed_pages', JSON.stringify(res.allowed_pages || []));
       })
    );*/
  }

  forgotPassword(data: {
    username: string;
    email: string;
    }): Observable<AuthResponse> {
    /*return this.http.post<AuthResponse>(API_URL, {
      action: 'forgot_password',
      ...data
    });*/
    return of({ message: 'OTP sent successfully' });
  }

  verifyOtp(data: {
    username: string;
    otp: string;
    }): Observable<AuthResponse> {
    /*return this.http.post<AuthResponse>(API_URL, {
      action: 'verify_otp',
      ...data
    });*/
     return of({ verified: true, message: 'OTP verified' });
  }

  resendOtp(data: { username: string }): Observable<AuthResponse> {
  /*return this.http.post<AuthResponse>(API_URL, {
    action: 'resend_otp',
    ...data
  });*/
  return of({ message: 'OTP resent successfully' });
}

  resetPassword(data: {
    username: string;
    new_password: string;
    }): Observable<AuthResponse> {
    /*return this.http.post<AuthResponse>(API_URL, {
      action: 'reset_password',
      ...data
    });*/
    return of({ message: 'Password reset successfully' });
  }

  getRoles() {
    return of({ roles: ['operator'] });
    /*return this.http.post<any>(API_URL_USER, {
     action: 'roles'
    });*/
  }
  
  /*------------Access control methods-------------------------------*/

  getAllowedPages(): string[] {
    const pages = this.storageGet('allowed_pages');
    return pages ? JSON.parse(pages) : [];
  }

  canview(page:string):boolean{
    if (this.isAdmin()) return true; 
    return this.getAllowedPages().includes(page);
  }

  getrole(): string {
    return this.storageGet('role') || '';
  }

  isAdmin():boolean {
    return this.getrole().toLowerCase() === 'admin';
  }
  
   logout(): void {
    this.storageClear();
  }

  /*----------Allowed permissions based on role--------------*/
  getPermissions(role: string): Observable<any> {
  /*return this.http.post<any>(API_URL_ACCESS, {
    action: 'view',
    role: role
  });*/

  return of({
      permissions: {
        'Asset Details':     { view: true, create: true, edit: true, delete: true },
        'Part Details':      { view: true, create: true, edit: true, delete: true },
        'Parameter Details': { view: true, create: true, edit: true, delete: true },
        'Alarm Details':     { view: true, create: true, edit: true, delete: true },
        'User Management':   { view: true, create: true, edit: true, delete: true },
        'Data Assign':       { view: true, create: true, edit: true, delete: true },
        'Alert Details':     { view: true, create: true, edit: true, delete: true },
      }
    });
  }

updatePermissions(role: string, permissions: any[]): Observable<any> {
  /*return this.http.post<any>(API_URL_ACCESS, {
    action: 'update',
    role: role,
    permissions: permissions
  });*/
  return of({ message: 'Permissions updated successfully' });
}

/* -------------Assets------------ */
assetAction(data: any): Observable<any> {
  /*return this.http.post<any>(API_URL_ASSET, data, {
    headers: this.authHeaders()
  });*/

  if (data.action === 'view') {
      return of({
        assets: [
          { id: 1, asset_name: 'CNC Machine 01', asset_number: 'AST-001', type: 'CNC Lathe',   controller: 'Fanuc',      ip_address: '192.168.1.100', port: '8193' },
          { id: 2, asset_name: 'Drill Press 01', asset_number: 'AST-002', type: 'Drill Press', controller: 'Siemens',    ip_address: '192.168.1.101', port: '8194' },
          { id: 3, asset_name: 'Milling MC 01',  asset_number: 'AST-003', type: 'Milling',     controller: 'Fanuc',      ip_address: '192.168.1.102', port: '8195' },
          { id: 4, asset_name: 'Lathe MC 01',    asset_number: 'AST-004', type: 'CNC Lathe',   controller: 'Mitsubishi', ip_address: '192.168.1.103', port: '8196' },
        ]
      });
    }
    if (data.action === 'create') return of({ message: 'Asset created successfully' });
    if (data.action === 'update') return of({ message: 'Asset updated successfully' });
    if (data.action === 'delete') return of({ message: 'Asset deleted successfully' });
    return of({});
}

/*----------------Parts-------------*/
partAction(data: any): Observable<any> {
  /*return this.http.post<any>(API_URL_PART, data, {
    headers: this.authHeaders()
  });*/

  if (data.action === 'view') {
  return of({
    parts: [
      { id: 1, part_name: 'Part A',   part_number: 'PRT-001', customer_code: 'CUST-001', description: 'Steel shaft component' },
      { id: 2, part_name: 'Part B',   part_number: 'PRT-002', customer_code: 'CUST-002', description: 'Cast iron gear' },
      { id: 3, part_name: 'Part C',   part_number: 'PRT-003', customer_code: 'CUST-003', description: 'Aluminum housing' },
    ]
  });
}
    if (data.action === 'create') return of({ message: 'Part created successfully' });
    if (data.action === 'update') return of({ message: 'Part updated successfully' });
    if (data.action === 'delete') return of({ message: 'Part deleted successfully' });
    return of({});
}

/*----------Permission check for directives -----------*/
hasPermission(permission: string): boolean {

    // handle admin-only pages
    if (permission === 'admin') return this.isAdmin();  
  
    // Admin always sees everything
    if (this.getrole().toLowerCase() === 'admin') return true;

    const stored = this.storageGet('permissions');
    if (!stored) return false;

    const permissions = JSON.parse(stored);
     // Handle ALL_ACCESS
    if (permissions === 'ALL_ACCESS') return true;
    const [page, action] = permission.split(':');

     // Check page permissions
    const pagePerms = permissions[page];
    if (!pagePerms) return false;

    return pagePerms[action] === true;
}

/* ------------------Users--------------- */
getUsers(): Observable<any> {
  /*return this.http.post<any>(API_URL_USER, {
    action: 'view'   
  });*/
  
  return of({
      users: [
        { id: 1, username: 'admin', name: 'Admin', email: 'admin@example.com', phone_number: '9876543210', employee_id: 'EMP001', role: 'admin' },
      ]
    });
}

createUser(data: {
  username: string;
  password: string;
  name: string;
  phone_number: string;
  employee_id: string;
  email: string;
  role: string;
}): Observable<any> {
  /*return this.http.post<any>(API_URL_USER, {
    ...data,
    action: 'create'
    
  });*/
  return of({ message: 'User created' });
}

updateUser(data: {
  id: number;
  name?: string;
  phone_number?: string;
  employee_id?: string;
  email?: string;
  role?: string;
}): Observable<any> {
  /*return this.http.post<any>(API_URL_USER, {
    ...data,
    action: 'update'
  });*/
  return of({ message: 'User updated' });
}

deleteUser(id: number): Observable<any> {
  /*return this.http.post<any>(API_URL_USER, {
    action: 'delete',
    id: id
  });*/
  return of({ message: 'User deleted' });
}

/* -----------------Parameters--------------- */
getParameters(): Observable<any> {
  /*return this.http.post<any>(API_URL_PARAM, { action: 'view' });*/

  return of({
      parameters: [
        { id: 1, parameter_name: 'Temperature', category: 'Thermal',    unit: '°C',   lower_limit: '20',  upper_limit: '80',   machine_type: 'CNC'  , is_active: true },
        { id: 2, parameter_name: 'Pressure',    category: 'Hydraulic',  unit: 'bar',  lower_limit: '5',   upper_limit: '50',   machine_type: 'Lathe' , is_active: false },
        { id: 3, parameter_name: 'Vibration',   category: 'Mechanical', unit: 'mm/s', lower_limit: '0',   upper_limit: '10',   machine_type: 'CNC'   , is_active: true },
        { id: 4, parameter_name: 'Speed',       category: 'Mechanical', unit: 'RPM',  lower_limit: '500', upper_limit: '3000', machine_type: 'Lathe' , is_active: false },
      ]
    });
}

createParameter(data: {
  parameter_name: string;
  category: string;
  unit: string;
  lower_limit: string;
  upper_limit: string;
  machine_type: string;
}): Observable<any> {
  return of({ message: 'Parameter created' });
  /*return this.http.post<any>(API_URL_PARAM, { ...data, action: 'create' });*/
}

updateParameter(data: {
  id: number;
  parameter_name?: string;
  category?: string;
  unit?: string;
  lower_limit?: string;
  upper_limit?: string;
  machine_type?: string;
}): Observable<any> {
  /*return this.http.post<any>(API_URL_PARAM, { ...data, action: 'update' });*/
  return of({ message: 'Parameter updated' });
}

deleteParameter(id: number): Observable<any> {
  return of({ message: 'Parameter deleted' });
 /* return this.http.post<any>(API_URL_PARAM, { action: 'delete', id: id });*/
}


/*---------------------- Alarms-------------- */
getAlarms(): Observable<any> {
  /*return this.http.post<any>(API_URL_ALARM, { action: 'view' });*/
  return of({
      alarms: [
        { id: 1, alarm_name: 'High Temp',      alarm_number: 'ALM-001', alarm_type: 'Critical', alarm_code: 'E001' },
        { id: 2, alarm_name: 'Low Pressure',   alarm_number: 'ALM-002', alarm_type: 'Warning',  alarm_code: 'W001' },
        { id: 3, alarm_name: 'Motor Overload', alarm_number: 'ALM-003', alarm_type: 'Critical', alarm_code: 'E002' },
        { id: 4, alarm_name: 'Door Open',      alarm_number: 'ALM-004', alarm_type: 'Info',     alarm_code: 'I001' },
      ]
    });
}

createAlarm(data: {
  alarm_name: string;
  alarm_number: string;
  alarm_type: string;
  alarm_code: string;
}): Observable<any> {
  /*return this.http.post<any>(API_URL_ALARM, { ...data, action: 'create' });*/
  return of({ message: 'Alarm created' });
}

updateAlarm(data: {
  id: number;
  alarm_name?: string;
  alarm_number?: string;
  alarm_type?: string;
  alarm_code?: string;
}): Observable<any> {
  /*return this.http.post<any>(API_URL_ALARM, { ...data, action: 'update' });*/
  return of({ message: 'Alarm updated' });
}

deleteAlarm(id: number): Observable<any> {
  /*return this.http.post<any>(API_URL_ALARM, { action: 'delete', id: id });*/
  return of({ message: 'Alarm deleted' });
}

/*---------------------- Machines-------------- */

getMachines(): Observable<any> {
  /*return this.http.post<any>(API_URL_MACHINE, { action: 'view' });*/
   return of({
      machines: [
        { machine_name: 'Machine_01', current_part: 'Shaft A',   planned_qty: 100, rejected_qty: 2, operator: 'Admin' },
        { machine_name: 'Machine_02', current_part: 'Gear B',    planned_qty: 80,  rejected_qty: 1, operator: 'Admin' },
        { machine_name: 'Machine_03', current_part: 'Housing C', planned_qty: 60,  rejected_qty: 0, operator: 'Admin' },
      ]
    });
}

// Create a machine (admin only)
createMachine(machine_name: string): Observable<any> {
  /*return this.http.post<any>(API_URL_MACHINE, {
    action: 'create',
    machine_name: machine_name
  });*/
  return of({ message: 'Machine created' });
}

// Update machine data (admin only)
updateMachine(data: {
  machine_name: string;
  current_part?: string;
  planned_qty?: number;
  rejected_qty?: number;
  operator?: string;
}): Observable<any> {
  /*return this.http.post<any>(API_URL_MACHINE, {
    ...data,
    action: 'update'
  });*/
  return of({ message: 'Machine updated' });
}

// Delete a machine (admin only)
deleteMachine(machine_name: string): Observable<any> {
  /*return this.http.post<any>(API_URL_MACHINE, {
    action: 'delete',
    machine_name: machine_name
  });*/
  return of({ message: 'Machine deleted' });
}

/* ----------------Alert & Mail Configuration -------------- */

viewAlertConfig(): Observable<any> {
  /*return this.http.post<any>(API_URL_ALERT, {
    action: 'view'
  });*/
  return of({
      cmms_alerts: true,
      pdf_reports: false,
      frequency:   'Daily',
      recipients: [
        { id: 1, name: 'Admin', email: 'admin@example.com' },
      ]
    });
}

saveAlertConfig(data: {
  cmms_alerts: boolean;
  pdf_reports: boolean;
  frequency: string;
}): Observable<any> {
  /*return this.http.post<any>(API_URL_ALERT, {
    ...data,
    action: 'save_config'
  });*/
  return of({ message: 'Alert configuration saved' });
}

addAlertRecipient(user_id: number): Observable<any> {
  /*return this.http.post<any>(API_URL_ALERT, {
    action: 'add_recipient',
    user_id: user_id
  });*/
  return of({ message: 'Alert recipient added' });
}

removeAlertRecipient(user_id: number): Observable<any> {
  /*return this.http.post<any>(API_URL_ALERT, {
    action: 'remove_recipient',
    user_id: user_id
  });*/
  return of({ message: 'Alert recipient removed' });
}

/*------OEE Monitoring------------------*/

  getOEEMachines(): Observable<any> {
     /*return this.http.post<any>(API_URL_SHIFT, { action: 'machines' });*/
      return of({ machine: ['Machine_01', 'Machine_02', 'Machine_03'] });
  }

  getOEEParts(): Observable<any> {
     /*return this.http.post<any>(API_URL_SHIFT, { action: 'parts' });*/
       return of({ part: ['Shaft A', 'Gear B', 'Housing C'] });
  }

  getOEEShifts(): Observable<any> {
     /*return this.http.post<any>(API_URL_SHIFT, { action: 'shifts' });*/
      return of({
      shifts: [
         { name: 'Morning', start_hour: 6,  end_hour: 14 },
         { name: 'Evening', start_hour: 14, end_hour: 22 },
         { name: 'Night',   start_hour: 22, end_hour: 6  },
       ]
     });
  }


  getFilterOptions(): Observable<FilterOptions> {
  return forkJoin({
    machines: this.getOEEMachines(),
    parts: this.getOEEParts(),
    shifts: this.getOEEShifts()
  }).pipe(
    map(res => ({
      machines: res.machines.machine,
      parts: res.parts.part,
      shifts: res.shifts.shifts
    }))
  );
}

  getDashboard(payload: Omit<DashboardRequest, 'action'>): Observable<DashboardResponse> {
    /*return this.http.post<DashboardResponse>(API_URL_OEE, {
      action: 'view',
      ...payload
    });*/

    return of({
      meta: {
        shift:       'Morning',
        shift_start: '06:00',
        shift_end:   '14:00',
        date_filter: new Date().toISOString().split('T')[0]
      },
      cards: {
        total_produced: 240,
        accepted:       230,
        rejected:       10,
        uptime:         420,
        downtime:       60
      },
      charts: {
        availability: 87.5,
        performance:  92.3,
        quality:      95.8,
        oee:          77.4
      },
      downtime: [
        { id: 1, machine_name: 'Machine_01', start_time: '08:00', end_time: '08:30', duration: 30, alarm_type: 'Critical', alarm_code: 'E001' },
        { id: 2, machine_name: 'Machine_02', start_time: '10:15', end_time: '10:45', duration: 30, alarm_type: 'Warning',  alarm_code: 'W001' },
      ]
    });
  }

  // action: 'update_downtime'
  updateDowntime(payload: Omit<UpdateDowntimeRequest, 'action'>): Observable<UpdateResponse> {
    /*return this.http.post<UpdateResponse>(API_URL_OEE, {
      action: 'edit',
      ...payload
    });*/
    return of({ message: 'Downtime updated successfully' });
  }

/*--------Condition monitoring--------*/

  getConditionMachines(): Observable<any> {
     /*return this.http.post<any>(API_URL_DROPDOWN, { action: 'machines' });*/
     return of({ machines: ['Machine_01', 'Machine_02', 'Machine_03'] });
  }

  getConditionShifts(): Observable<any> {
     /*return this.http.post<any>(API_URL_DROPDOWN, { action: 'shifts' });*/
     return of({
      shifts: [
        { shift_name: 'Morning', start_hour: 6,  end_hour: 14 },
        { shift_name: 'Evening', start_hour: 14, end_hour: 22 },
        { shift_name: 'Night',   start_hour: 22, end_hour: 6  },
      ]
    });
  }

  getConditionParameters(): Observable<any> {
      /*return this.http.post<any>(API_URL_DROPDOWN, { action: 'parameters' });*/
      return of({ parameters: ['Temperature', 'Pressure', 'Vibration', 'Speed'] });
  }

  /* ── Condition Monitoring ── */
  getConditionData(payload: ConditionRequest): Observable<ConditionResponse> {
   /*return this.http.post<ConditionResponse>(API_URL_CONDITION, {
     action:    'view',
     machine:   payload.machine,
     parameter: payload.parameter,
     shift:     payload.shift,
     date:      payload.date
   });
  }*/

   return of({
      parameter: {
        name:        payload.parameter || 'Temperature',
        unit:        '°C',
        upper_limit: 80,
        lower_limit: 20
      },
      highest_value: 76.4,
      lowest_value:  22.1,
      chart: [
        { time: '06:00', value: 24.5 },
        { time: '07:00', value: 35.2 },
        { time: '08:00', value: 48.7 },
        { time: '09:00', value: 62.3 },
        { time: '10:00', value: 71.8 },
        { time: '11:00', value: 76.4 },
        { time: '12:00', value: 68.9 },
        { time: '13:00', value: 55.1 },
      ],
      violations: [
        { time: '11:00 AM', violation_type: 'Upper Limit', actual_value: 76.4, limit: 75, indicator: '↑' },
      ]
    });

}
}