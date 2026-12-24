package com.abrag.app.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import com.abrag.app.MainActivity;
import com.abrag.app.R;

public class AbragMoonWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        updateWidgets(context, appWidgetManager, appWidgetIds);
    }

    public static void updateWidgets(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        SharedPreferences p = AbragWidgetStore.prefs(context);
        String moonPhase = p.getString("moonPhase", "القمر");
        int moonPct = p.getInt("moonPct", 92);
        String luckyColor = p.getString("luckyColor", "الذهبي");
        int luckyNumber = p.getInt("luckyNumber", 7);

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            102,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        for (int widgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_abrag_moon);
            views.setTextViewText(R.id.widget_moon_phase, moonPhase + " · " + moonPct + "%");
            views.setTextViewText(R.id.widget_moon_color, "لون اليوم: " + luckyColor);
            views.setTextViewText(R.id.widget_moon_number, "الرقم: " + luckyNumber + " · أبراج");
            views.setOnClickPendingIntent(R.id.widget_moon_root, pendingIntent);
            manager.updateAppWidget(widgetId, views);
        }
    }
}
