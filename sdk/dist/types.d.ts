/**
 * TW$P SDK v0.1 的介面契約。這個檔案是唯一的真相來源：mock 與日後的正式版都實作它。
 * 狀態：討論稿。名稱、欄位都可能改。
 */
/** 保密等級，由低到高。 */
export type Classification = 'public' | 'department' | 'confidential';
/** 物件代號，格式 `<類型>:<編號>`，例如 `announcement:1228`。 */
export type ObjectRef = `${string}:${string}`;
/** 應用/服務可以申請的權限範圍。清單由平台核定，不能自創。 */
export type Scope = 'iam.directory.read' | 'notify.send' | 'notify.high' | 'calendar.items.read' | 'calendar.items.write' | 'todo.write' | 'announcement.read' | 'announcement.publish';
/** 服務可以出現在平台的哪些位置。 */
export type Surface = 'full-page' | 'channel-tab' | 'card' | 'link-unfurl' | 'widget' | 'todo-item' | 'calendar-item' | 'ai-tool';
/** 誰負責這個應用/服務。欄位與註冊、審查、服務詳情共用同一份。 */
export interface AppOwner {
    /** 單位代碼，例如 `U-20418`，從組織目錄選。名稱由平台帶入，改組時自動更新。 */
    unit: string;
    /** 維護者的員工編號，例如 `E-100231`。至少兩位，才不會有人離開就沒人管。只給平台與內部查詢，不顯示給使用者。 */
    maintainers: readonly [string, string, ...string[]];
    /** 使用者出問題時找誰。寫窗口，不寫個人。 */
    support: string;
}
/** 一份清單宣告服務是誰做的、要什麼權限、出現在哪裡。用 `defineApp()` 建立。 */
export interface AppManifest {
    /** 服務代號，小寫英數與連字號。 */
    app: string;
    /** 顯示名稱。 */
    title: string;
    /** 一句話說明，會顯示在服務目錄。 */
    summary: string;
    /** 負責團隊。 */
    owner: AppOwner;
    /** 服務會處理的最高保密等級。 */
    classification: Classification;
    /** 要用的權限與用途，例如 `{ 'notify.send': '停電前通知受影響的同仁' }`。用途就是使用者與審查者看到的文字。 */
    scopes: Readonly<Partial<Record<Scope, string>>>;
    surfaces: readonly Surface[];
    events?: {
        /** 只能發布自己領域的事件：`evt.<領域>.<物件>.<動作過去式>`。 */
        publishes?: readonly string[];
        subscribes?: readonly string[];
    };
}
export interface User {
    id: string;
    name: string;
    departmentId: string;
    departmentName: string;
    active: boolean;
}
/** 使用者此刻的情境。缺漏時填 `unknown`，授權會當作不允許。 */
export interface RequestContext {
    network: 'intranet' | 'vpn' | 'internet' | 'unknown';
    device: 'managed' | 'personal' | 'fo-shared' | 'unknown';
    authStrength: 'password' | 'mfa' | 'badge';
}
/** 一次請求的身分。只能由 `auth.verify()` 取得，不要自己組。 */
export interface Session {
    readonly user: User;
    readonly context: RequestContext;
    readonly traceId: string;
}
export interface AuthApi {
    /** 驗證請求帶來的 token，取得使用者與情境。失敗時丟出 `unauthenticated`。 */
    verify(request: {
        headers: Record<string, string | undefined>;
    }): Promise<Session>;
}
export type AuthzAction = 'read' | 'download' | 'share' | 'edit' | 'publish';
/** 允許，但呼叫端必須照做的附帶條件。 */
export type Obligation = 'watermark' | 'preview-only' | 'auto-logout';
export type DecisionReason = 'allowed' | 'no_relation' | 'classification_policy' | 'context_policy' | 'context_unknown' | 'app_classification' | 'outside_managed_range' | 'audience_required' | 'mfa_required' | 'authz_unavailable';
export interface Decision {
    allowed: boolean;
    reason: DecisionReason;
    /** 可以直接顯示給使用者的說明。 */
    message: string;
    obligations: readonly Obligation[];
    /** 可以申請存取時才有。 */
    requestAccessUrl?: string;
}
export interface CheckInput {
    action: AuthzAction;
    object: ObjectRef;
    /** `publish` 必填。平台自己估算人數並檢查管理範圍，不採信呼叫端給的數字。 */
    audience?: Audience;
}
export interface AuthzApi {
    /**
     * 這個人現在能不能對這個物件做這件事。
     * 不允許時回傳 `allowed: false`，不丟錯；授權服務沒回應時也回傳不允許。
     */
    check(session: Session, action: AuthzAction, object: ObjectRef, options?: {
        audience?: Audience;
    }): Promise<Decision>;
    /** 一次判斷多筆，結果順序與輸入相同。清單畫面一律用這支，不要在迴圈裡呼叫 `check`。 */
    checkMany(session: Session, inputs: readonly CheckInput[]): Promise<Decision[]>;
}
/** 發給誰。部門只存關係，不展開成名單。 */
export type Audience = {
    kind: 'users';
    ids: readonly string[];
} | {
    kind: 'department';
    id: string;
    includeChildren: boolean;
} | {
    kind: 'everyone';
};
export interface AudiencePreview {
    /** 是否在這個人的管理範圍內。 */
    allowed: boolean;
    estimatedCount: number;
    label: string;
    message: string;
}
export interface DirectoryApi {
    /** 只回傳基本欄位。電話、職等、主管要另外申請。 */
    getUser(session: Session, id: string): Promise<User>;
    searchUsers(session: Session, query: string): Promise<User[]>;
    /** 發送前先確認：能不能發給這些人、大約幾人。 */
    previewAudience(session: Session, audience: Audience): Promise<AudiencePreview>;
}
export interface NotificationInput {
    to: Audience;
    /** 會出現在鎖定畫面，不要放機密內容。 */
    title: string;
    summary?: string;
    /** 只表達重要程度；要不要彈窗由平台與使用者設定決定。`high` 需要 `notify.high`。 */
    importance?: 'normal' | 'high';
    link: string;
    /** 同一件事重送時用同一個值，使用者只會收到一次。內容或對象不同時不能共用，會丟錯。 */
    idempotencyKey: string;
    /** 對象是部門或全員時必填，用來檢查管理範圍；超過 5,000 人時，這個人還要先完成多因素驗證。 */
    onBehalfOf?: Session;
}
export interface NotificationReceipt {
    id: string;
    acceptedCount: number;
    /** true 代表這是重送，沒有再發一次。 */
    duplicate: boolean;
}
export interface NotifyApi {
    /** 超量或沒有權限時會丟錯，不會假裝成功。 */
    send(input: NotificationInput): Promise<NotificationReceipt>;
}
/** 其他服務放上行事曆的項目。行事曆只顯示，權限仍由來源物件決定。 */
export interface TimeItem {
    /** 來源物件，也是判斷權限的依據。 */
    source: ObjectRef;
    title: string;
    start: string;
    end: string;
    detailUrl: string;
    /** 是否佔用忙閒。 */
    busy: boolean;
}
/** 沒有權限看來源時，`title` 是「忙碌」，而且沒有 `detailUrl`。 */
export interface VisibleTimeItem {
    title: string;
    start: string;
    end: string;
    detailUrl?: string;
    masked: boolean;
}
export interface CalendarApi {
    /** 發布或更新時間項目。同一個 `source` 再發一次就是更新。 */
    publishItem(session: Session, item: TimeItem): Promise<void>;
    listItems(session: Session, range: {
        from: string;
        to: string;
    }): Promise<VisibleTimeItem[]>;
}
export interface PlatformEvent<T = unknown> {
    id: string;
    type: string;
    /** 事件由哪個應用/服務發出。 */
    source: string;
    time: string;
    /** 只放 ID 與摘要，要細節時再呼叫 API。 */
    data: T;
    /** 自動化的層數，由平台填寫，用來擋下無限迴圈。 */
    depth: number;
}
export interface EventsApi {
    publish<T>(type: string, data: T): Promise<PlatformEvent<T>>;
    subscribe<T>(type: string, handler: (event: PlatformEvent<T>) => void | Promise<void>): () => void;
}
/** v0.1 只支援平面物件的 JSON Schema 子集。 */
export interface InputSchema {
    type: 'object';
    properties: Record<string, {
        type: 'string' | 'number' | 'boolean';
        description: string;
    }>;
    required?: readonly string[];
}
export interface ActionDefinition<I = Record<string, unknown>, O = unknown> {
    /** 全平台唯一，例如 `todo.create`。 */
    id: string;
    title: string;
    description: string;
    input: InputSchema;
    scopes: readonly Scope[];
    /** 會不會把資料送出平台。 */
    egress: boolean;
    /** 同一請求重送是否安全。 */
    idempotent: boolean;
    run(input: I, meta: {
        idempotencyKey: string;
    }): Promise<O>;
}
/** 動作登記一次，平台產生的四個出口。 */
export interface ActionOutlets {
    api: {
        method: 'POST';
        path: string;
    };
    sdk: string;
    automationStep: {
        id: string;
        title: string;
        form: InputSchema;
    };
    mcpTool: {
        name: string;
        description: string;
        inputSchema: InputSchema;
        annotations: {
            idempotentHint: boolean;
            openWorldHint: boolean;
        };
    };
}
export interface ActionsApi {
    register<I, O>(action: ActionDefinition<I, O>): ActionOutlets;
    run<O = unknown>(id: string, input: Record<string, unknown>, options: {
        idempotencyKey: string;
    }): Promise<O>;
    /** 「當…就…」：事件發生後執行動作。回傳值用來取消規則。 */
    when<T>(eventType: string, actionId: string, map: (event: PlatformEvent<T>) => Record<string, unknown>): () => void;
}
/** 五種標準資料形狀。畫面、AI 彙整與聊天卡片共用同一份資料。 */
export type WidgetData = {
    shape: 'number';
    value: number;
    unit: string;
    label: string;
    link?: string;
} | {
    shape: 'list';
    items: readonly {
        title: string;
        note?: string;
        link?: string;
    }[];
} | {
    shape: 'timeline';
    items: readonly {
        title: string;
        start: string;
        end: string;
        link?: string;
    }[];
} | {
    shape: 'status';
    level: 'ok' | 'warning' | 'down';
    label: string;
    link?: string;
} | {
    shape: 'table';
    columns: readonly {
        key: string;
        label: string;
        unit?: string;
    }[];
    rows: readonly Record<string, string | number>[];
};
export type WidgetShape = WidgetData['shape'];
export interface WidgetDefinition<S extends WidgetShape = WidgetShape> {
    id: string;
    title: string;
    shape: S;
    sizes: readonly ('S' | 'M' | 'L')[];
    scopes: readonly Scope[];
    /** 收到這些事件才重新載入。 */
    refreshOn?: readonly string[];
    open: string;
    /** 以使用者身分取資料，只回傳這個人看得到的內容。 */
    load(session: Session, twsp: Twsp): Promise<Extract<WidgetData, {
        shape: S;
    }>>;
}
export interface WidgetsApi {
    register<S extends WidgetShape>(widget: WidgetDefinition<S>): void;
    load(session: Session, id: string): Promise<WidgetData>;
}
/** 後端拿到的 SDK 物件。所有能力都從這裡進去。 */
export interface Twsp {
    readonly app: AppManifest;
    readonly auth: AuthApi;
    readonly authz: AuthzApi;
    readonly directory: DirectoryApi;
    readonly notify: NotifyApi;
    readonly calendar: CalendarApi;
    readonly events: EventsApi;
    readonly actions: ActionsApi;
    readonly widgets: WidgetsApi;
}
