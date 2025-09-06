#include <iostream>
#include "HCNetSDK.h"

int main() {
    // Initialize SDK
    if (!NET_DVR_Init()) {
        std::cerr << "SDK Init failed" << std::endl;
        return -1;
    }

    // Set connection timeout (optional)
    NET_DVR_SetConnectTime(2000, 1);  // 2 seconds

    // Set reconnection
    NET_DVR_SetReconnect(10000, true);  // 10s

    // Login to device
    NET_DVR_DEVICEINFO_V30 deviceInfo;
    LONG lUserID = NET_DVR_Login_V30("192.168.1.100", 8000, "admin", "12345", &deviceInfo);
    
    if (lUserID < 0) {
        std::cerr << "Login failed, error code: " << NET_DVR_GetLastError() << std::endl;
        NET_DVR_Cleanup();
        return -1;
    }

    std::cout << "Login successful. Device serial: " << deviceInfo.sSerialNumber << std::endl;

    // Start live preview (first channel)
    NET_DVR_CLIENTINFO clientInfo = {0};
    clientInfo.lChannel = 1;
    clientInfo.hPlayWnd = NULL;  // NULL for SDK demo, use HWND for GUI
    clientInfo.lLinkMode = 0;    // TCP
    clientInfo.sMultiCastIP = NULL;

    LONG lRealPlayHandle = NET_DVR_RealPlay_V30(lUserID, &clientInfo, NULL, NULL, TRUE);
    if (lRealPlayHandle < 0) {
        std::cerr << "RealPlay failed, error code: " << NET_DVR_GetLastError() << std::endl;
    } else {
        std::cout << "Streaming started..." << std::endl;
        std::cout << "Press Enter to stop..." << std::endl;
        std::cin.get();

        NET_DVR_StopRealPlay(lRealPlayHandle);
    }

    NET_DVR_Logout(lUserID);
    NET_DVR_Cleanup();

    return 0;
}
