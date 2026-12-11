/**
 * ============================================================
 * timerService.js
 * ------------------------------------------------------------
 * Quản lý thời gian làm bài.
 *
 * Chức năng:
 * - Tạo timer
 * - Đếm ngược
 * - Kiểm tra hết giờ
 * - Tính thời gian còn lại
 * - Tính thời gian đã trôi qua
 * - Tính % thời gian
 * - Format MM:SS / HH:MM:SS
 * ============================================================
 */


/**
 * ============================================================
 * CHUYỂN THỜI GIAN VỀ MILLISECOND
 * ============================================================
 */

const toTimestamp = (time) => {

    if (time === null || time === undefined) {
        return null;
    }

    // Nếu đã là timestamp
    if (typeof time === "number") {

        return Number.isFinite(time)
            ? time
            : null;

    }

    // Nếu là Date
    if (time instanceof Date) {

        const timestamp = time.getTime();

        return Number.isNaN(timestamp)
            ? null
            : timestamp;

    }

    // Nếu là chuỗi ISO
    const timestamp =
        new Date(time).getTime();

    return Number.isNaN(timestamp)
        ? null
        : timestamp;

};


/**
 * ============================================================
 * TẠO TIMER
 *
 * durationMinutes:
 * số phút làm bài
 * ============================================================
 */

export const createTimer = (
    durationMinutes
) => {

    const minutes =
        Number(durationMinutes);

    const safeMinutes =
        Number.isFinite(minutes) &&
        minutes > 0
            ? minutes
            : 0;


    const duration =
        safeMinutes *
        60 *
        1000;


    const startTime =
        Date.now();


    const endTime =
        startTime +
        duration;


    return {

        startTime,

        endTime,

        duration,

        durationMinutes:
            safeMinutes

    };

};


/**
 * ============================================================
 * LẤY THỜI GIAN CÒN LẠI
 *
 * Trả về milliseconds
 * ============================================================
 */

export const getRemainingTime = (
    endTime
) => {

    const end =
        toTimestamp(endTime);


    if (end === null) {

        return 0;

    }


    const remaining =
        end - Date.now();


    return Math.max(
        0,
        remaining
    );

};


/**
 * ============================================================
 * KIỂM TRA HẾT GIỜ
 * ============================================================
 */

export const isTimeExpired = (
    endTime
) => {

    const end =
        toTimestamp(endTime);


    if (end === null) {

        return false;

    }


    return Date.now() >= end;

};


/**
 * ============================================================
 * FORMAT MILLISECOND
 *
 * Ví dụ:
 * 65000 -> 01:05
 * ============================================================
 */

export const formatTime = (
    milliseconds
) => {

    const time =
        Number(milliseconds);


    if (
        !Number.isFinite(time) ||
        time <= 0
    ) {

        return "00:00";

    }


    const totalSeconds =
        Math.ceil(
            time / 1000
        );


    const minutes =
        Math.floor(
            totalSeconds / 60
        );


    const seconds =
        totalSeconds % 60;


    return (

        String(minutes)
            .padStart(2, "0")

        +

        ":"

        +

        String(seconds)
            .padStart(2, "0")

    );

};


/**
 * ============================================================
 * FORMAT GIỜ : PHÚT : GIÂY
 *
 * Ví dụ:
 * 3665000 -> 01:01:05
 * ============================================================
 */

export const formatTimeFull = (
    milliseconds
) => {

    const time =
        Number(milliseconds);


    if (
        !Number.isFinite(time) ||
        time <= 0
    ) {

        return "00:00:00";

    }


    const totalSeconds =
        Math.ceil(
            time / 1000
        );


    const hours =
        Math.floor(
            totalSeconds / 3600
        );


    const minutes =
        Math.floor(
            (totalSeconds % 3600) / 60
        );


    const seconds =
        totalSeconds % 60;


    return (

        String(hours)
            .padStart(2, "0")

        +

        ":"

        +

        String(minutes)
            .padStart(2, "0")

        +

        ":"

        +

        String(seconds)
            .padStart(2, "0")

    );

};


/**
 * ============================================================
 * TÍNH END TIME TỪ START TIME + DURATION
 * ============================================================
 */

export const calculateEndTime = (
    startTime,
    durationMinutes
) => {

    const start =
        toTimestamp(startTime);


    const minutes =
        Number(durationMinutes);


    if (
        start === null ||
        !Number.isFinite(minutes) ||
        minutes < 0
    ) {

        return null;

    }


    const duration =
        minutes *
        60 *
        1000;


    return new Date(
        start + duration
    ).toISOString();

};


/**
 * ============================================================
 * LẤY THỜI GIAN ĐÃ TRÔI QUA
 *
 * Trả về milliseconds
 * ============================================================
 */

export const getElapsedTime = (
    startTime,
    endTime
) => {

    const start =
        toTimestamp(startTime);


    const end =
        toTimestamp(endTime);


    if (
        start === null ||
        end === null
    ) {

        return 0;

    }


    const now =
        Date.now();


    return Math.min(

        Math.max(
            0,
            now - start
        ),

        Math.max(
            0,
            end - start
        )

    );

};


/**
 * ============================================================
 * LẤY PHẦN TRĂM THỜI GIAN ĐÃ TRÔI QUA
 *
 * 0 -> 100
 * ============================================================
 */

export const getTimeProgress = (
    startTime,
    endTime
) => {

    const start =
        toTimestamp(startTime);


    const end =
        toTimestamp(endTime);


    if (
        start === null ||
        end === null
    ) {

        return 0;

    }


    const total =
        end - start;


    if (total <= 0) {

        return 100;

    }


    const elapsed =
        Date.now() - start;


    const progress =
        (elapsed / total) * 100;


    return Number(

        Math.min(
            100,
            Math.max(
                0,
                progress
            )
        ).toFixed(2)

    );

};


/**
 * ============================================================
 * LẤY SỐ PHÚT CÒN LẠI
 * ============================================================
 */

export const getRemainingMinutes = (
    endTime
) => {

    const remaining =
        getRemainingTime(
            endTime
        );


    if (remaining <= 0) {

        return 0;

    }


    return Math.ceil(
        remaining / 60000
    );

};


/**
 * ============================================================
 * LẤY SỐ GIÂY CÒN LẠI
 * ============================================================
 */

export const getRemainingSeconds = (
    endTime
) => {

    const remaining =
        getRemainingTime(
            endTime
        );


    if (remaining <= 0) {

        return 0;

    }


    return Math.ceil(
        remaining / 1000
    );

};


/**
 * ============================================================
 * KIỂM TRA BÀI ĐANG TRONG THỜI GIAN
 *
 * - Chưa tới start -> false
 * - Đã quá end -> false
 * - Không có start -> cho phép
 * - Không có end -> cho phép
 * ============================================================
 */

export const isWithinTime = (
    startTime,
    endTime
) => {

    const now =
        Date.now();


    const start =
        toTimestamp(startTime);


    const end =
        toTimestamp(endTime);


    if (
        start !== null &&
        now < start
    ) {

        return false;

    }


    if (
        end !== null &&
        now >= end
    ) {

        return false;

    }


    return true;

};


/**
 * ============================================================
 * LẤY TRẠNG THÁI TIMER
 *
 * return:
 *
 * {
 *   status: "not_started"
 *   status: "running"
 *   status: "expired"
 *   remainingTime
 *   progress
 * }
 * ============================================================
 */

export const getTimerStatus = (
    startTime,
    endTime
) => {

    const start =
        toTimestamp(startTime);


    const end =
        toTimestamp(endTime);


    const now =
        Date.now();


    // Không có thời gian
    if (
        start === null &&
        end === null
    ) {

        return {

            status: "unlimited",

            remainingTime: 0,

            progress: 0

        };

    }


    // Chưa bắt đầu
    if (
        start !== null &&
        now < start
    ) {

        return {

            status: "not_started",

            remainingTime:
                end !== null
                    ? Math.max(
                        0,
                        end - now
                    )
                    : 0,

            progress: 0

        };

    }


    // Đã hết giờ
    if (
        end !== null &&
        now >= end
    ) {

        return {

            status: "expired",

            remainingTime: 0,

            progress: 100

        };

    }


    // Đang làm bài
    return {

        status: "running",

        remainingTime:
            end !== null
                ? Math.max(
                    0,
                    end - now
                )
                : 0,

        progress:
            start !== null &&
            end !== null
                ? getTimeProgress(
                    start,
                    end
                )
                : 0

    };

};


/**
 * ============================================================
 * LẤY TIMER DẠNG HIỂN THỊ
 *
 * Dùng trực tiếp trên màn hình làm bài.
 * ============================================================
 */

export const getTimerDisplay = (
    endTime
) => {

    const remaining =
        getRemainingTime(
            endTime
        );


    return {

        milliseconds:
            remaining,

        seconds:
            getRemainingSeconds(
                endTime
            ),

        minutes:
            getRemainingMinutes(
                endTime
            ),

        text:
            formatTime(
                remaining
            ),

        fullText:
            formatTimeFull(
                remaining
            ),

        expired:
            isTimeExpired(
                endTime
            )

    };

};