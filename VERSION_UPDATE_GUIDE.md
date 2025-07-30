# מדריך עדכון גרסאות - חפצי חיים בגיא צלמוות

## סקירה כללית
כאשר מעדכנים את גרסת האפליקציה, יש צורך לשנות את הגרסה בכמה קבצים שונים. מדריך זה מפרט את כל המקומות שצריכים עדכון.

## קבצים שצריכים עדכון גרסה

### 1. `package.json`
**מיקום**: `/package.json`
**שדות שצריכים עדכון**:
```json
{
  "version": "1.0.7"  // ← שנה כאן
}
```

### 2. `app.json`
**מיקום**: `/app.json`
**שדות שצריכים עדכון**:
```json
{
  "expo": {
    "version": "1.0.7",  // ← שנה כאן
    "android": {
      "versionCode": 3,  // ← שנה כאן (מספר שלם עולה)
      "versionName": "1.0.7"  // ← שנה כאן
    }
  }
}
```

### 3. `android/app/build.gradle`
**מיקום**: `/android/app/build.gradle`
**שדות שצריכים עדכון**:
```gradle
android {
    defaultConfig {
        versionCode 3  // ← שנה כאן (מספר שלם עולה)
        versionName "1.0.7"  // ← שנה כאן
    }
}
```

### 4. `android/app/build/outputs/apk/release/output-metadata.json`
**מיקום**: `/android/app/build/outputs/apk/release/output-metadata.json`
**הערה**: קובץ זה נוצר אוטומטית בזמן build, אבל כדאי לוודא שהוא מעודכן
```json
{
  "version": 3,  // ← צריך להתאים ל-versionCode
  "elements": [
    {
      "versionCode": 3,  // ← צריך להתאים
      "versionName": "1.0.7"  // ← צריך להתאים
    }
  ]
}
```

## סדר העדכון המומלץ

### שלב 1: עדכון הקבצים הראשיים
1. **עדכן `package.json`** - שנה את `"version"`
2. **עדכן `app.json`** - שנה את `"version"`, `"versionCode"`, ו-`"versionName"`
3. **עדכן `android/app/build.gradle`** - שנה את `versionCode` ו-`versionName`

### שלב 2: בדיקות
1. **בדוק עקביות** - וודא שכל הגרסאות זהות
2. **בדוק versionCode** - וודא שהוא עולה (מספר שלם חיובי)

### שלב 3: Build ובדיקה
1. **בנה את האפליקציה** - `expo run:android`
2. **בדוק את output-metadata.json** - וודא שהוא מעודכן

## כללי חשובים

### versionCode
- **חייב להיות מספר שלם עולה**
- **לא יכול לחזור על עצמו**
- **דוגמה**: 1, 2, 3, 4, 5...

### versionName
- **פורמט**: "X.Y.Z" (לדוגמה: "1.0.7")
- **צריך להיות זהה** בכל הקבצים
- **מומלץ**: semver format

### version (בקבצים שונים)
- **package.json**: גרסת הפרויקט
- **app.json**: גרסת האפליקציה
- **build.gradle**: גרסת Android

## דוגמה לעדכון מ-1.0.7 ל-1.0.8

### package.json
```json
{
  "version": "1.0.8"
}
```

### app.json
```json
{
  "expo": {
    "version": "1.0.8",
    "android": {
      "versionCode": 4,
      "versionName": "1.0.8"
    }
  }
}
```

### android/app/build.gradle
```gradle
android {
    defaultConfig {
        versionCode 4
        versionName "1.0.8"
    }
}
```

## בדיקות אחרי עדכון

1. **בדוק שהאפליקציה נבנית** - `expo run:android`
2. **בדוק שהגרסה נכונה** - בתוך האפליקציה
3. **בדוק שהתקנה עובדת** - על מכשיר או emulator
4. **בדוק שהעדכון עובד** - אם זה עדכון קיים

## הערות חשובות

- **תמיד עדכן את versionCode** - גם אם רק versionName השתנה
- **בדוק עקביות** - כל הגרסאות צריכות להיות זהות
- **שמור גיבוי** - לפני עדכון גרסה
- **תעד את השינויים** - מה השתנה בגרסה החדשה 