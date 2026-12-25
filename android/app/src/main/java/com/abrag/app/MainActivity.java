package com.abrag.app;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        EdgeToEdge.enable(
            this,
            SystemBarStyle.dark(Color.TRANSPARENT),
            SystemBarStyle.dark(Color.TRANSPARENT)
        );
        registerPlugin(AbragWidgetPlugin.class);
        registerPlugin(AbragAnalyticsPlugin.class);
        super.onCreate(savedInstanceState);
        // Guarantee solid deep royal cosmos window background so no drawable ever bleeds into system insets
        getWindow().setBackgroundDrawable(new ColorDrawable(Color.parseColor("#040F27")));
    }
}
