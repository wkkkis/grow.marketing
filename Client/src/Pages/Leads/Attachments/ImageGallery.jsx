import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css";

import "./ImageGalley.css";

import { Navigation, Pagination, Mousewheel, Keyboard } from "swiper/modules";

const ImageGallery = () => {
  return (
    <Swiper
      cssMode={true}
      navigation={true}
      pagination={true}
      mousewheel={true}
      keyboard={true}
      modules={[Navigation, Pagination, Mousewheel, Keyboard]}
      className="mySwiper"
    >
      <SwiperSlide>
        <img src="/logo192.png" />
      </SwiperSlide>
      <SwiperSlide>
        <img src="/images/background/login-1.png" />
      </SwiperSlide>
    </Swiper>
  );
};

export default ImageGallery;
