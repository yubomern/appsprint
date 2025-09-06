#include <opencv2/opencv.hpp>
#include <iostream>

int main() {
    std::string rtsp_url = "rtsp://admin:12345@192.168.1.100:554/Streaming/Channels/101";

    cv::VideoCapture cap(rtsp_url);

    if (!cap.isOpened()) {
        std::cerr << "Failed to open camera" << std::endl;
        return -1;
    }

    cv::Mat frame;
    while (true) {
        cap >> frame;
        if (frame.empty()) break;

        cv::imshow("IP Camera", frame);
        if (cv::waitKey(30) >= 0) break;
    }

    cap.release();
    cv::destroyAllWindows();
    return 0;
}
