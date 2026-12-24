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

public class AbragDailyWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        updateWidgets(context, appWidgetManager, appWidgetIds);
    }

    public static void updateWidgets(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        SharedPreferences p = AbragWidgetStore.prefs(context);
        String signName = p.getString("signName", "برج الأسد");
        String dateLabel = p.getString("dateLabel", "اليوم");
        String headline = p.getString("advice", "يوم مناسب لترتيب أولوياتك المهنية بهدوء وثقة.");
        int career = p.getInt("careerScore", 90);
        int love = p.getInt("loveScore", 88);
        String goldenHour = p.getString("goldenHour", "10:15 ص");

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            101,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        for (int widgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_abrag_daily);
            views.setTextViewText(R.id.widget_daily_sign, signName + " · حظك اليوم");
            views.setTextViewText(R.id.widget_daily_date, dateLabel);
            views.setTextViewText(R.id.widget_daily_headline, headline);
            views.setTextViewText(R.id.widget_daily_career, "العمل " + career + "%");
            views.setTextViewText(R.id.widget_daily_love, "العاطفة " + love + "%");
            views.setTextViewText(R.id.widget_daily_hour, "الذهبية " + goldenHour);
            views.setOnClickPendingIntent(R.id.widget_daily_root, pendingIntent);
            manager.updateAppWidget(widgetId, views);
        }
    }
}
