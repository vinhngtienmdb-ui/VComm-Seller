export interface GroupBuyTier {
  minUsers: number;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  sold: number;
  rating: number;
  shopLocation: string;
  categoryId?: string;
  description?: string;
  shopName?: string;
  isMall?: boolean;
  
  // Group Buy
  isGroupBuy?: boolean;
  groupBuyPrice?: number;
  groupBuyMinUsers?: number;
  groupBuyCurrentUsers?: number;
  groupBuyEndsAt?: Date;
  groupBuyTiers?: GroupBuyTier[];

  // Flash Sale
  isFlashSale?: boolean;
  flashSalePrice?: number;
  flashSaleSold?: number;
  flashSaleStock?: number;
}

export interface Store {
  id: string;
  slug: string;
  name: string;
  address: string;
  phone: string;
  description: string;
  openHours: string;
  latitude: number | null;
  longitude: number | null;
  productCount: number;
}

export const MOCK_PRODUCTS: Product[] = [
  {
    "id": "p_nex_1",
    "name": "Combo 2 Túi 5,5Kg Bột Giặt Lix Đậm Đặc - Gấp Đôi Sức Mạnh Tẩy Sạch Vết Bẩn, Khửi Mùi Ẩm Mốc, Dùng Cho Giặt Máy & Tay",
    "price": 378250,
    "originalPrice": 445000,
    "image": "/images/products/hero_-_combo_4_t_i_b_t_gi_t_lix_d_m_d_c_5_5_kg_d69df3d41d0745bc9c66d0b05ae1f061_small.png",
    "sold": 488,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 2 Túi 5,5Kg Bột Giặt Lix Đậm Đặc - Gấp Đôi Sức Mạnh Tẩy Sạch Vết Bẩn, Khửi Mùi Ẩm Mốc, Dùng Cho Giặt Máy & Tay chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 302600,
    "flashSaleSold": 6,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_2",
    "name": "Combo 2 Túi 5,5Kg Bột Giặt Lix Extra Hương Chanh - Làm Sạch Vết Bẩn Giúp Quần Áo Trắng Sáng, Dùng Cho Giặt Tay & Máy",
    "price": 370005,
    "originalPrice": 435300,
    "image": "/images/products/hero_-_combo_2_t_i_b_t_gi_t_lix_extra_h__ng_chanh_5_5_kg_33a94ecf2f014bf197376f08dcf7a7cc_small.png",
    "sold": 167,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 2 Túi 5,5Kg Bột Giặt Lix Extra Hương Chanh - Làm Sạch Vết Bẩn Giúp Quần Áo Trắng Sáng, Dùng Cho Giặt Tay & Máy chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_3",
    "name": "Combo 2 Túi 5,5Kg Bột Giặt Lix Sạch Thơm Hương Hoa - Khửi Mùi Ẩm Mốc, Lưu Hương Cả Ngày, Dùng Giặt Tay & Máy",
    "price": 598000,
    "image": "/images/products/hero_-_combo_2_t_i_b_t_gi_t_lix_d_m_d_c_s_ch_th_m_5_5kg_03_a03a84caebc742ef82722503da6894ea_small.png",
    "sold": 190,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 2 Túi 5,5Kg Bột Giặt Lix Sạch Thơm Hương Hoa - Khửi Mùi Ẩm Mốc, Lưu Hương Cả Ngày, Dùng Giặt Tay & Máy chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_4",
    "name": "Combo 2 Túi 5.5KG Bột Giặt Lix Extra Hương Nước Hoa Gấp Đôi Sức Mạnh Giặt Tẩy, Quần Ao Sạch Thơm,Dùng Giặt Tay & Máy",
    "price": 370140,
    "originalPrice": 597000,
    "image": "/images/products/hero_-_combo_2_t_i_b_t_gi_t_lix_extra_h__ng_n__c_hoa_5_5_kg_f6def383a62a48b1bfaa825d2e746008_small.png",
    "sold": 470,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 2 Túi 5.5KG Bột Giặt Lix Extra Hương Nước Hoa Gấp Đôi Sức Mạnh Giặt Tẩy, Quần Ao Sạch Thơm,Dùng Giặt Tay & Máy chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 314619,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 1,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 314619
      },
      {
        "minUsers": 5,
        "price": 296112
      }
    ]
  },
  {
    "id": "p_nex_5",
    "name": "Combo 3 Can 3,3Kg Nước Giặt Lix Siêu Sạch Hương Hoàng Hôn Tím - Tẩy Sạch Vết Bẩn, Quần Áo Trắng Sáng, Không Bám Bẩn",
    "price": 387600,
    "originalPrice": 510000,
    "image": "/images/products/__c_r_a_ch_n_lix_si_u_d_m_d_c_h__ng_b__i_h_ng_v__hoa_anh_d_o_3_5kg_can_73fcc38e7ecd42caa6c39712a0e3b8c8_small.png",
    "sold": 201,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 3 Can 3,3Kg Nước Giặt Lix Siêu Sạch Hương Hoàng Hôn Tím - Tẩy Sạch Vết Bẩn, Quần Áo Trắng Sáng, Không Bám Bẩn chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_6",
    "name": "Combo 3 Can 3,5Kg Nước Rửa Chén Lix Siêu Đậm Đặc Hương Quế Và Cam Thơm Ấm Làm Sạch Bóng Vết Bẩn Dầu Mỡ, Bảo Vệ Da Tay",
    "price": 268800,
    "originalPrice": 480000,
    "image": "/images/products/r_a_ch_n_lix_si_u_d_m_d_c_h__ng_b__i_h_ng_v__hoa_anh_d_o_3_5kg_can__2__15728e85af0f4fa6854d4294e96741ca_small.png",
    "sold": 297,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 3 Can 3,5Kg Nước Rửa Chén Lix Siêu Đậm Đặc Hương Quế Và Cam Thơm Ấm Làm Sạch Bóng Vết Bẩn Dầu Mỡ, Bảo Vệ Da Tay chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_7",
    "name": "Combo 3 Can 3,6L Nước Lau Sàn Lix Sạch Thơm Linh Lan & Cam Bergamot - Công Thức Đậm Đặc Giúp Đuổi Côn Trùng Hiệu Quả",
    "price": 450000,
    "image": "/images/products/bo_3_n__c_lau_s_n_lix_s_ch_th_m_h__ng_linh_lan___cam_bergamot_3_6l_c04_131058ff29e9416c910fa66181a0333c_small.png",
    "sold": 323,
    "rating": 4.9,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 3 Can 3,6L Nước Lau Sàn Lix Sạch Thơm Linh Lan & Cam Bergamot - Công Thức Đậm Đặc Giúp Đuổi Côn Trùng Hiệu Quả chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_8",
    "name": "Combo 3 Túi 3,2Kg Nước Giặt On1 Chống Lem Màu - Tẩy Sạch Mọi Vết Bẩn Giúp Quần Áo Mềm Mại, Chuyên Dùng Cho Máy Giặt",
    "price": 654000,
    "image": "/images/products/hero_-_combo_3_n__c_gi_t_on1_ch_ng_lem_m_u_fresh_sakura_3_2kg_t_i_262fb8e6df4242088bfe54e32357e2f9_small.png",
    "sold": 313,
    "rating": 4.5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 3 Túi 3,2Kg Nước Giặt On1 Chống Lem Màu - Tẩy Sạch Mọi Vết Bẩn Giúp Quần Áo Mềm Mại, Chuyên Dùng Cho Máy Giặt chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 523200,
    "flashSaleSold": 6,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_9",
    "name": "Combo 10 Gói 33GR Chân Gà Ăn Liền Gu Trội - Vị Tùy Chọn Siêu Ngon, Dai Giòn Sựt Sựt, Ăn Liền Tiện Lợi",
    "price": 105840,
    "originalPrice": 147000,
    "image": "/images/products/hero_-_combo_10_ch_n_g__gu_tr_i_e64969ab77d04e4a956a353affb361fe_small.png",
    "sold": 309,
    "rating": 5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_okenki",
    "description": "Sản phẩm Combo 10 Gói 33GR Chân Gà Ăn Liền Gu Trội - Vị Tùy Chọn Siêu Ngon, Dai Giòn Sựt Sựt, Ăn Liền Tiện Lợi chính hãng, chất lượng cao từ thương hiệu Rong biển & Ăn vặt. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Rong biển & Ăn vặt Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_10",
    "name": "Combo Mix 50 Gói 33GR Chân Gà Ăn Liền Gu Trội - Nhiều Vị Siêu Ngon, Dai Giòn Sựt Sựt, Ăn Liền Tiện Lợi",
    "price": 331200,
    "originalPrice": 360000,
    "image": "/images/products/hero_-_bundle_g_i__50_ch_n_g__h_n_h_p_580da5ee725642c89c68f05d3ca97568_small.png",
    "sold": 344,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_okenki",
    "description": "Sản phẩm Combo Mix 50 Gói 33GR Chân Gà Ăn Liền Gu Trội - Nhiều Vị Siêu Ngon, Dai Giòn Sựt Sựt, Ăn Liền Tiện Lợi chính hãng, chất lượng cao từ thương hiệu Rong biển & Ăn vặt. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Rong biển & Ăn vặt Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_11",
    "name": "Gói Ăn Vặt Giải Trí Tiện Lợi - Chân Gà Nhiều Vị Thích Hợp Cho Những Buổi Xem Phim",
    "price": 66240,
    "originalPrice": 72000,
    "image": "/images/products/hero_-_bundle_g_i_gia_v__d_m_d__ti_n_l_i__3__132e6753d8ae4dcf9d464120eef87b98_small.png",
    "sold": 287,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_okenki",
    "description": "Sản phẩm Gói Ăn Vặt Giải Trí Tiện Lợi - Chân Gà Nhiều Vị Thích Hợp Cho Những Buổi Xem Phim chính hãng, chất lượng cao từ thương hiệu Rong biển & Ăn vặt. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Rong biển & Ăn vặt Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 56304,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 1,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 56304
      },
      {
        "minUsers": 5,
        "price": 52992
      }
    ]
  },
  {
    "id": "p_nex_12",
    "name": "Gói Ăn Vặt Giòn Ngon Gu Trội & Okenki Tiện Lợi – Chân Gà & Rong Biển Nhiều Vị, Giòn Ngon Khó Cưỡng",
    "price": 139000,
    "image": "/images/products/hero_-_bundle__n_v_t_gi_n_ngon_d9195f9b22984de69fcaa60dc6919496_small.png",
    "sold": 197,
    "rating": 5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_okenki",
    "description": "Sản phẩm Gói Ăn Vặt Giòn Ngon Gu Trội & Okenki Tiện Lợi – Chân Gà & Rong Biển Nhiều Vị, Giòn Ngon Khó Cưỡng chính hãng, chất lượng cao từ thương hiệu Rong biển & Ăn vặt. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Rong biển & Ăn vặt Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_13",
    "name": "Gói Bột Giặt Đại Gia Đình Tiện Lợi - Giặt Sạch Nhanh Chóng Và Tiết Kiệm Hơn Mỗi Ngày",
    "price": 332640,
    "originalPrice": 415800,
    "image": "/images/products/hero_-_bundle_g_i_s_ch_b_n_c_ng_d_u___lix__11__bc33c110c77b4e6692fc4d6f20296ca2_small.png",
    "sold": 376,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_other",
    "description": "Sản phẩm Gói Bột Giặt Đại Gia Đình Tiện Lợi - Giặt Sạch Nhanh Chóng Và Tiết Kiệm Hơn Mỗi Ngày chính hãng, chất lượng cao từ thương hiệu Khác. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Khác Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_14",
    "name": "Gói Chăm Sóc Da Colorkey & Alba Tiện Lợi - Làm Sạch Và Cấp Ẩm Dịu Nhẹ Cho Da",
    "price": 360740,
    "originalPrice": 424400,
    "image": "/images/products/upload_297b01bc9fbb4527954afa756e4d1e6b_small.jpg",
    "sold": 175,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Gói Chăm Sóc Da Colorkey & Alba Tiện Lợi - Làm Sạch Và Cấp Ẩm Dịu Nhẹ Cho Da chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_15",
    "name": "Gói Chăm Sóc Gia Đình & Nhà Cửa Lix Tiện Lợi – Làm Sạch Từ Quần Áo Đến Gian Bếp Gia Đình Bạn",
    "price": 492150,
    "originalPrice": 579000,
    "image": "/images/products/hero_-_bundle_ch_m_s_c_gia_d_nh_ti_n_l_i_b4177bc5ead04f38be026ac24b4712ba_small.png",
    "sold": 146,
    "rating": 4.9,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Gói Chăm Sóc Gia Đình & Nhà Cửa Lix Tiện Lợi – Làm Sạch Từ Quần Áo Đến Gian Bếp Gia Đình Bạn chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 393720,
    "flashSaleSold": 13,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_16",
    "name": "Gói Chăm Sóc Nhà Cửa Lix & On1 Tiện Lợi - Giải Pháp Làm Sạch Toàn Diện Cho Gia Đình",
    "price": 277200,
    "originalPrice": 308000,
    "image": "/images/products/upload_8415e73d20224630899f978892050f27_small.jpg",
    "sold": 428,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Gói Chăm Sóc Nhà Cửa Lix & On1 Tiện Lợi - Giải Pháp Làm Sạch Toàn Diện Cho Gia Đình chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_17",
    "name": "Combo 3 Can 3,5Kg Nước Rửa Chén Lix Siêu Đậm Đặc Hương Bưởi Hồng & Hoa Anh Đào, Sạch Bóng Vết Bẩn Dầu Mỡ, Bảo Vệ Da Tay",
    "price": 268800,
    "originalPrice": 480000,
    "image": "/images/products/o_3_can_n__c_r_a_ch_n_lix_si_u_d_m_d_c_h__ng_b__i_qu__v__cam_3_5kg_can_29e3ab7611a44be7a75f1329a0024b5a_small.png",
    "sold": 188,
    "rating": 4.9,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 3 Can 3,5Kg Nước Rửa Chén Lix Siêu Đậm Đặc Hương Bưởi Hồng & Hoa Anh Đào, Sạch Bóng Vết Bẩn Dầu Mỡ, Bảo Vệ Da Tay chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_18",
    "name": "Combo 3 Can 3,5KG Nước Rửa Chén Lix Siêu Sạch Hương Chanh Làm Sạch Vết Bẩn Dầu Mỡ, Khử Mùi Tanh Trên Chén Dĩa",
    "price": 328440,
    "originalPrice": 357000,
    "image": "/images/products/hero_-_combo_3_n__c_r_a_ch_n_si_u_s_ch_chanh_3_5kg_c04_df70ce09aa95422c93cdb62d59bf46dd_small.png",
    "sold": 480,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 3 Can 3,5KG Nước Rửa Chén Lix Siêu Sạch Hương Chanh Làm Sạch Vết Bẩn Dầu Mỡ, Khử Mùi Tanh Trên Chén Dĩa chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 279174,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 0,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 279174
      },
      {
        "minUsers": 5,
        "price": 262752
      }
    ]
  },
  {
    "id": "p_nex_19",
    "name": "Combo 3 Túi 3,2Kg Nước Giặt Xả On1 - Bảo Vệ Sợi Vải, Lưu Hương Lâu, Giúp Quần Áo Mềm Mại, Chuyên Dùng Cho Máy Giặt",
    "price": 601680,
    "originalPrice": 654000,
    "image": "/images/products/_n__c_gi_t_x__on1_2_trong_1_h__ng_bamboo_charcoal__new__3_2kg_t04_-t_i_ba741b4983584174b7736dea496322ad_small.png",
    "sold": 205,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 3 Túi 3,2Kg Nước Giặt Xả On1 - Bảo Vệ Sợi Vải, Lưu Hương Lâu, Giúp Quần Áo Mềm Mại, Chuyên Dùng Cho Máy Giặt chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_20",
    "name": "Combo 3 Túi 3,2Kg Nước Rửa Chén On1 Tinh Dầu Chanh Xả - Làm Sạch Vết Bẩn Dầu Mỡ Trên Chén Dĩa, Mùi Hương Thiên Nhiên",
    "price": 441600,
    "originalPrice": 480000,
    "image": "/images/products/hero_-_combo_3_n__c_r_a_ch_n_on1_chanh_s__3_2kg_t04__t_i__9665da383c814324af3874392ce7c745_small.png",
    "sold": 465,
    "rating": 4.9,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 3 Túi 3,2Kg Nước Rửa Chén On1 Tinh Dầu Chanh Xả - Làm Sạch Vết Bẩn Dầu Mỡ Trên Chén Dĩa, Mùi Hương Thiên Nhiên chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_21",
    "name": "Combo 4 Chai 1KG Nước Rửa Chén On1 Tinh Dầu Gừng Xả - Làm Sạch Vết Bẩn Dầu Mỡ, Khử Mùi Tanh Khi Sử Dụng",
    "price": 282256,
    "originalPrice": 306800,
    "image": "/images/products/hero_-_combo_3_n__c_r_a_ch_n_on1_chanh_s__3_2kg_t04__t_i___2__f7e5ff5051f54f8f925038a67610bbc5_small.png",
    "sold": 71,
    "rating": 4.5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 4 Chai 1KG Nước Rửa Chén On1 Tinh Dầu Gừng Xả - Làm Sạch Vết Bẩn Dầu Mỡ, Khử Mùi Tanh Khi Sử Dụng chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_22",
    "name": "Combo 4 Chai 500G Gel Tẩy Bồn Cầu Và Nhà Tắm On1 - Diệt Sạch Vi Khuẩn, Tẩy Ố, Làm Trắng Nhà Tắm Hiệu Quả",
    "price": 182000,
    "image": "/images/products/hero_-_combo_4_gel_t_y_b_n_c_u___nh__t_m_on1_500g_ch24_4a24e74d801a446892d166720e768ec8_small.png",
    "sold": 397,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 4 Chai 500G Gel Tẩy Bồn Cầu Và Nhà Tắm On1 - Diệt Sạch Vi Khuẩn, Tẩy Ố, Làm Trắng Nhà Tắm Hiệu Quả chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 145600,
    "flashSaleSold": 14,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_23",
    "name": "Combo 4 Chai 500ml Nước Lau Bếp On1 Tinh Dầu Chanh Yuzu - Tẩy Sạch Mảng Bám Dầu Mỡ, Khửi Mùi Hiệu Quả",
    "price": 215280,
    "originalPrice": 234000,
    "image": "/images/products/hero_-_combo_4_n__c_lau_b_p_on1_tinh_d_u_chanh_yuzu_500ml_ch20_099782aef303476eb25e4ab378052e34_small.png",
    "sold": 224,
    "rating": 4.9,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 4 Chai 500ml Nước Lau Bếp On1 Tinh Dầu Chanh Yuzu - Tẩy Sạch Mảng Bám Dầu Mỡ, Khửi Mùi Hiệu Quả chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_24",
    "name": "Combo 4 Chai 500ml Nước Lau Đa Năng On1 Hương Bamboo Charcoal, Sạch Nhanh Vết Bẩn, Dùng Trên Nhiều Bề Mặt",
    "price": 220800,
    "originalPrice": 240000,
    "image": "/images/products/hero_-_combo_4_n__c_lau_da_n_ng_on1h__ng_bamboo_charcoal_500ml_ch20_f79b6f57aeea43aaab8952cf8612ccf7_small.png",
    "sold": 439,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 4 Chai 500ml Nước Lau Đa Năng On1 Hương Bamboo Charcoal, Sạch Nhanh Vết Bẩn, Dùng Trên Nhiều Bề Mặt chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_25",
    "name": "Combo 4 Chai 500ml Nước Lau Kính On1 Tinh Dầu Trà Tràm Làm Sạch Bề Măt Kính, Tạo Bề Mặt Ngăn Bám Bụi",
    "price": 205712,
    "originalPrice": 223600,
    "image": "/images/products/hero_-_combo_4_n__c_lau_k_nh_on1_tinh_d_u_tr_m_tr__500ml_ch20_420c1226899a468397fe78e4e533e2d9_small.png",
    "sold": 60,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_on1",
    "description": "Sản phẩm Combo 4 Chai 500ml Nước Lau Kính On1 Tinh Dầu Trà Tràm Làm Sạch Bề Măt Kính, Tạo Bề Mặt Ngăn Bám Bụi chính hãng, chất lượng cao từ thương hiệu On1. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "On1 Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 174855,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 1,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 174855
      },
      {
        "minUsers": 5,
        "price": 164569
      }
    ]
  },
  {
    "id": "p_nex_26",
    "name": "Combo 2 Mascara COLORKEY - Giúp Mi Dài & Tơi, Tạo Cảm Giác Tự Nhiên, Nhanh Khô, Không Lem Khi Sử Dụng",
    "price": 311040,
    "originalPrice": 388800,
    "image": "/images/products/hero_-_colorkey_long__dense_mascara_800fe8ce8d594865b57f443e09592034_small.png",
    "sold": 334,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Combo 2 Mascara COLORKEY - Giúp Mi Dài & Tơi, Tạo Cảm Giác Tự Nhiên, Nhanh Khô, Không Lem Khi Sử Dụng chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_27",
    "name": "Combo 2 Son Bóng COLORKEY Airy - Chất Son Bền Màu Lâu Trôi, Tạo Hiệu Ứng Gương",
    "price": 388800,
    "image": "/images/products/hero_-_colorkey_airy_lip_mirror_series__8c1f361cdaa842b79f5e20035b33a015_small.png",
    "sold": 243,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Combo 2 Son Bóng COLORKEY Airy - Chất Son Bền Màu Lâu Trôi, Tạo Hiệu Ứng Gương chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_28",
    "name": "Combo 2 Son Kem Lì COLORKEY Airy Velvet - Chất Kem Mỏng Mịn, Bền Màu Lâu Trôi",
    "price": 418000,
    "image": "/images/products/hero_-_colorkey_airy_velvet_lip_lacquer_7bcf1ba02c9f443bbf14a3ac37499037_small.png",
    "sold": 335,
    "rating": 5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Combo 2 Son Kem Lì COLORKEY Airy Velvet - Chất Kem Mỏng Mịn, Bền Màu Lâu Trôi chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_29",
    "name": "Gói Kết Hợp Son Airy Velvet & Son Bouncy Creamy COLORKEY - Chất Kem Mỏng Mịn, Dành Cho Môi Khô & Dạng Hũ Tiện Lợi",
    "price": 432855,
    "image": "/images/products/hero_-_bundle_mix_son_kem_b_n___son_b_ng_colorkey__2__55084954db5b435191d01fdfbdfef951_small.png",
    "sold": 151,
    "rating": 5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Gói Kết Hợp Son Airy Velvet & Son Bouncy Creamy COLORKEY - Chất Kem Mỏng Mịn, Dành Cho Môi Khô & Dạng Hũ Tiện Lợi chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 346284,
    "flashSaleSold": 25,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_30",
    "name": "Gói Kết Hợp Son Airy Velvet & Son Bouncy Creamy COLORKEY Tiện Lợi – Kết Cấu Mềm Mượt, Che Phủ Môi Khô Hiệu Quả",
    "price": 346284,
    "originalPrice": 432855,
    "image": "/images/products/hero_-_bundle_mix_son_kem_b_n___son_b_ng_colorkey__2__f7308fc1d39a40e1bacbbed84746f74d_small.png",
    "sold": 132,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Gói Kết Hợp Son Airy Velvet & Son Bouncy Creamy COLORKEY Tiện Lợi – Kết Cấu Mềm Mượt, Che Phủ Môi Khô Hiệu Quả chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_31",
    "name": "Gói Kết Hợp Son Water Tint & Lip Mud COLORKEY Tiện Lợi - Dưỡng Ẩm, Lên Màu Chuẩn, Chất Nhung Mềm Mịn, Che Vân Môi",
    "price": 639000,
    "image": "/images/products/hero_-_bundle_mix_son_kem_b_n___son_tint_b_ng_colorkey_589ec27678f242bd89347ecff705d602_small.png",
    "sold": 125,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Gói Kết Hợp Son Water Tint & Lip Mud COLORKEY Tiện Lợi - Dưỡng Ẩm, Lên Màu Chuẩn, Chất Nhung Mềm Mịn, Che Vân Môi chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_32",
    "name": "Gói Son COLORKEY Water Tint & Lip Mud Tiện Lợi – Mềm Mịn, Che Vân Môi, Giữ Màu Bền Lâu",
    "price": 523980,
    "originalPrice": 639000,
    "image": "/images/products/hero_-_bundle_mix_son_kem_b_n___son_tint_b_ng_colorkey_37e91c8783024dacbc094d723e964d44_small.png",
    "sold": 65,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Gói Son COLORKEY Water Tint & Lip Mud Tiện Lợi – Mềm Mịn, Che Vân Môi, Giữ Màu Bền Lâu chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 445383,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 2,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 445383
      },
      {
        "minUsers": 5,
        "price": 419184
      }
    ]
  },
  {
    "id": "p_nex_33",
    "name": "Gói Son Kem Lì & Son Bóng COLORKEY Tiện Lợi - Chất Son Bền Màu Lâu Trôi, Dễ Phối Nhiều Tone Makeup Khác Nhau",
    "price": 322720,
    "originalPrice": 403400,
    "image": "/images/products/hero_-_bundle_mix_son_kem_l____son_b_ng_colorkey_cc331789b80c47749b922e98e1afe4f5_small.png",
    "sold": 152,
    "rating": 4.9,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Gói Son Kem Lì & Son Bóng COLORKEY Tiện Lợi - Chất Son Bền Màu Lâu Trôi, Dễ Phối Nhiều Tone Makeup Khác Nhau chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_34",
    "name": "Combo 3 Hũ 230G Sa Tế Bào Ngư Dầu Oliu Ông Chà Và - Vị Cay Hài Hòa Kết Hợp Nguyên Liệu Hải Sản Cao Cấp",
    "price": 303600,
    "originalPrice": 330000,
    "image": "/images/products/hero_-_combo_3_sa_t__b_o_ng__230gr__ng_ch__v__733c53873ebd462fae2dffc50cd7eacd_small.png",
    "sold": 121,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_ongchava",
    "description": "Sản phẩm Combo 3 Hũ 230G Sa Tế Bào Ngư Dầu Oliu Ông Chà Và - Vị Cay Hài Hòa Kết Hợp Nguyên Liệu Hải Sản Cao Cấp chính hãng, chất lượng cao từ thương hiệu Ông Chà Và. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Ông Chà Và Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_35",
    "name": "Combo 3 Hũ 230G Sa Tế Sò Điệp XO Dầu Oliu Ông Chà Và - Vị Cay Ngon Đậm Đà Từ Hải Sản Cao Cấp",
    "price": 270480,
    "originalPrice": 294000,
    "image": "/images/products/hero_-_combo_3_sa_t__s__di_p_230gr__ng_ch__v__a83dcf21a7684523889e87904efbd166_small.png",
    "sold": 186,
    "rating": 4.5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_ongchava",
    "description": "Sản phẩm Combo 3 Hũ 230G Sa Tế Sò Điệp XO Dầu Oliu Ông Chà Và - Vị Cay Ngon Đậm Đà Từ Hải Sản Cao Cấp chính hãng, chất lượng cao từ thương hiệu Ông Chà Và. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Ông Chà Và Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_36",
    "name": "Gói Gia Vị & Đồ Cay Ông Chà Và Tiện Lợi - Phù Hợp Ăn Vặt, Nấu Nướng, Trộn Món Cay, Mang Đến Trải Nghiệm Cay Đậm Đà",
    "price": 232000,
    "image": "/images/products/hero_-_bundle_gia_v____d__cay_d83637105a31455e89896181ff965714_small.png",
    "sold": 142,
    "rating": 5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_ongchava",
    "description": "Sản phẩm Gói Gia Vị & Đồ Cay Ông Chà Và Tiện Lợi - Phù Hợp Ăn Vặt, Nấu Nướng, Trộn Món Cay, Mang Đến Trải Nghiệm Cay Đậm Đà chính hãng, chất lượng cao từ thương hiệu Ông Chà Và. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Ông Chà Và Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 185600,
    "flashSaleSold": 11,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_37",
    "name": "Gói Gia Vị Bếp Ông Chà Và Tiện Lợi - Sa Tế, Tương Ớt, Muối Kim Sa Mang Lại Vị Ngon Cho Mâm Cơm Ngày Tết",
    "price": 139000,
    "image": "/images/products/hero_-_bundle_g_i_gia_v__nh__b_p_da_n_ng_d2042f5e54744317a0173790a7184de5_small.png",
    "sold": 283,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_ongchava",
    "description": "Sản phẩm Gói Gia Vị Bếp Ông Chà Và Tiện Lợi - Sa Tế, Tương Ớt, Muối Kim Sa Mang Lại Vị Ngon Cho Mâm Cơm Ngày Tết chính hãng, chất lượng cao từ thương hiệu Ông Chà Và. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Ông Chà Và Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_38",
    "name": "Gói Gia Vị Tết Sum Vầy Ông Chà Và Tiện Lợi – Đủ Vị Cay Mặn Ngọt Cho Mâm Cơm Tết Đoàn Viên",
    "price": 428000,
    "image": "/images/products/125_-_copy_-_copy_94b0d776f85a4f2d80841ec7933619a3_small.png",
    "sold": 135,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_ongchava",
    "description": "Sản phẩm Gói Gia Vị Tết Sum Vầy Ông Chà Và Tiện Lợi – Đủ Vị Cay Mặn Ngọt Cho Mâm Cơm Tết Đoàn Viên chính hãng, chất lượng cao từ thương hiệu Ông Chà Và. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Ông Chà Và Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_39",
    "name": "Gói Gia Vị Và Mì Udon Ông Chà Và Tiện Lợi - Mì Udon Khô Kết Hợp Sa Tế Bào Ngư & Rong Biển Thơm Giòn",
    "price": 203000,
    "image": "/images/products/hero_-_bundle__gia_v__v__m__udon__3__8d78b3435b5042c086e484f1f0326a4d_small.png",
    "sold": 145,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_ongchava",
    "description": "Sản phẩm Gói Gia Vị Và Mì Udon Ông Chà Và Tiện Lợi - Mì Udon Khô Kết Hợp Sa Tế Bào Ngư & Rong Biển Thơm Giòn chính hãng, chất lượng cao từ thương hiệu Ông Chà Và. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Ông Chà Và Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 172550,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 2,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 172550
      },
      {
        "minUsers": 5,
        "price": 162400
      }
    ]
  },
  {
    "id": "p_nex_40",
    "name": "Gói Sa Tế Và Tương Chấm Ông Chà Và Tiện Lợi - Đa Dạng Gia Vị Cho Gian Bếp Việt",
    "price": 131750,
    "originalPrice": 155000,
    "image": "/images/products/upload_1fca60be4c1d4f5cb9d8e2873656b2e0_small.jpg",
    "sold": 199,
    "rating": 4.5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_ongchava",
    "description": "Sản phẩm Gói Sa Tế Và Tương Chấm Ông Chà Và Tiện Lợi - Đa Dạng Gia Vị Cho Gian Bếp Việt chính hãng, chất lượng cao từ thương hiệu Ông Chà Và. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Ông Chà Và Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_41",
    "name": "Voucher B",
    "price": 39000,
    "image": "/images/products/no_image.jpg",
    "sold": 182,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_other",
    "description": "Sản phẩm Voucher B chính hãng, chất lượng cao từ thương hiệu Khác. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Khác Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_42",
    "name": "Gói voucher A",
    "price": 39000,
    "image": "/images/products/no_image.jpg",
    "sold": 109,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_other",
    "description": "Sản phẩm Gói voucher A chính hãng, chất lượng cao từ thương hiệu Khác. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Khác Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_43",
    "name": "Gói Vệ Sinh Đa Năng Lix & On1 Tiện Lợi - Hỗ Trợ Lau Dọn Và Tẩy Rửa Hiệu Quả",
    "price": 240300,
    "originalPrice": 267000,
    "image": "/images/products/upload_7de4aa8b62804bb0b23791de9682385b_small.jpg",
    "sold": 464,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Gói Vệ Sinh Đa Năng Lix & On1 Tiện Lợi - Hỗ Trợ Lau Dọn Và Tẩy Rửa Hiệu Quả chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 192240,
    "flashSaleSold": 28,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_44",
    "name": "Combo 2 Chai 50ml  Xịt Khoáng Alba Baby - Hỗ Trợ Làm Dịu Da, Giảm Hăm Và Bảo Vệ Da Nhạy Cảm Cho Bé",
    "price": 255000,
    "originalPrice": 300000,
    "image": "/images/products/upload_275eccac2f554b88af3a7eeeafacbb5e_small.jpg",
    "sold": 422,
    "rating": 5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_other",
    "description": "Sản phẩm Combo 2 Chai 50ml  Xịt Khoáng Alba Baby - Hỗ Trợ Làm Dịu Da, Giảm Hăm Và Bảo Vệ Da Nhạy Cảm Cho Bé chính hãng, chất lượng cao từ thương hiệu Khác. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Khác Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_45",
    "name": "Gói Snack Rong Biển Và Chân Gà Tiện Lợi - Kết Hợp Ăn Vặt Đậm Vị Và Giòn Ngon",
    "price": 159800,
    "originalPrice": 188000,
    "image": "/images/products/upload_2f736410bddf448ca426b790a1aba96b_small.jpg",
    "sold": 66,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_okenki",
    "description": "Sản phẩm Gói Snack Rong Biển Và Chân Gà Tiện Lợi - Kết Hợp Ăn Vặt Đậm Vị Và Giòn Ngon chính hãng, chất lượng cao từ thương hiệu Rong biển & Ăn vặt. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Rong biển & Ăn vặt Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_46",
    "name": "Gói Kẻ Mắt Và Chuốt Mi Colorkey Tiện Lợi - Hoàn Thiện Makeup Mắt Nhanh Gọn",
    "price": 280407,
    "originalPrice": 329891,
    "image": "/images/products/upload_db7ed5156e49489c85d4498e8d300182_small.jpg",
    "sold": 244,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_colorkey",
    "description": "Sản phẩm Gói Kẻ Mắt Và Chuốt Mi Colorkey Tiện Lợi - Hoàn Thiện Makeup Mắt Nhanh Gọn chính hãng, chất lượng cao từ thương hiệu Colorkey. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Colorkey Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 238345,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 2,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 238345
      },
      {
        "minUsers": 5,
        "price": 224325
      }
    ]
  },
  {
    "id": "p_nex_47",
    "name": "Gói Giặt Xả Và Lau Sàn Tiện Lợi - Nhà Cửa Sạch Thơm Mỗi Ngày",
    "price": 391000,
    "originalPrice": 460000,
    "image": "/images/products/upload_c66700f8070d467a8630e1079a7332b8_small.jpg",
    "sold": 68,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_other",
    "description": "Sản phẩm Gói Giặt Xả Và Lau Sàn Tiện Lợi - Nhà Cửa Sạch Thơm Mỗi Ngày chính hãng, chất lượng cao từ thương hiệu Khác. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Khác Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_48",
    "name": "Combo 3 Túi 2Kg Bột Giặt Lix Extra Hương Chanh Làm Sạch Vết Bẩn Giúp Quần Áo Trắng Sáng, Dùng Cho Giặt Tay & Máy",
    "price": 175950,
    "originalPrice": 207000,
    "image": "/images/products/upload_2c4e0158cefb4a90a4d6143bfde99a9e_small.jpg",
    "sold": 489,
    "rating": 5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 3 Túi 2Kg Bột Giặt Lix Extra Hương Chanh Làm Sạch Vết Bẩn Giúp Quần Áo Trắng Sáng, Dùng Cho Giặt Tay & Máy chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_49",
    "name": "Gói Xịt Khoáng Alba Skincare & Baby Tiện Lợi - Kết Hợp Chăm Sóc Da Cho Bé Và Người Lớn",
    "price": 454750,
    "originalPrice": 535000,
    "image": "/images/products/upload_ebf902fda43e4bb3868f1a202a00cc8f_small.jpg",
    "sold": 412,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_other",
    "description": "Sản phẩm Gói Xịt Khoáng Alba Skincare & Baby Tiện Lợi - Kết Hợp Chăm Sóc Da Cho Bé Và Người Lớn chính hãng, chất lượng cao từ thương hiệu Khác. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Khác Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_50",
    "name": "Combo 2 Túi 3,2Kg Nước Giặt Lix Đậm Đặc -Gấp Đôi Sức Mạnh Tẩy Sạch Vết Bẩn, Khửi Mùi Ẩm Mốc, Bảo Vệ Da Tay",
    "price": 225000,
    "originalPrice": 250000,
    "image": "/images/products/upload_d5d697c39c1a4d69b310900a27c8967c_small.jpg",
    "sold": 438,
    "rating": 4.6,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Combo 2 Túi 3,2Kg Nước Giặt Lix Đậm Đặc -Gấp Đôi Sức Mạnh Tẩy Sạch Vết Bẩn, Khửi Mùi Ẩm Mốc, Bảo Vệ Da Tay chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true,
    "isFlashSale": true,
    "flashSalePrice": 180000,
    "flashSaleSold": 10,
    "flashSaleStock": 50
  },
  {
    "id": "p_nex_51",
    "name": "Gói Giặt Giũ Và Vệ Sinh Lix & On1 Tiện Lợi - Làm Sạch Nhà Cửa Hiệu Quả Mỗi Ngày",
    "price": 184500,
    "originalPrice": 205000,
    "image": "/images/products/upload_7204554d5a714f77ac5af74841c81c6d_small.jpg",
    "sold": 448,
    "rating": 4.5,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Gói Giặt Giũ Và Vệ Sinh Lix & On1 Tiện Lợi - Làm Sạch Nhà Cửa Hiệu Quả Mỗi Ngày chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_52",
    "name": "Gói Nhà Sạch Và Quần Áo Thơm Lix & On1 Tiện Lợi - Kết Hợp Giặt Giũ Và Lau Dọn",
    "price": 225000,
    "originalPrice": 250000,
    "image": "/images/products/upload_27e8ba317f0b44bc96f8f34c844d227b_small.jpg",
    "sold": 279,
    "rating": 4.7,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_lix",
    "description": "Sản phẩm Gói Nhà Sạch Và Quần Áo Thơm Lix & On1 Tiện Lợi - Kết Hợp Giặt Giũ Và Lau Dọn chính hãng, chất lượng cao từ thương hiệu Lix. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Lix Official Store",
    "isMall": true
  },
  {
    "id": "p_nex_53",
    "name": "Gói Thực Phẩm Ăn Liền Bích Chi Tiện Lợi - Nhanh Gọn Và Dễ Chuẩn Bị",
    "price": 143500,
    "originalPrice": 175000,
    "image": "/images/products/upload_b2e8181fad494d17841db0c49938e564_small.jpg",
    "sold": 325,
    "rating": 4.8,
    "shopLocation": "TP. Hồ Chí Minh",
    "categoryId": "c_bichchi",
    "description": "Sản phẩm Gói Thực Phẩm Ăn Liền Bích Chi Tiện Lợi - Nhanh Gọn Và Dễ Chuẩn Bị chính hãng, chất lượng cao từ thương hiệu Thực phẩm Bích Chi. Hỗ trợ giao hàng nhanh và nhiều ưu đãi hấp dẫn tại VComm.",
    "shopName": "Thực phẩm Bích Chi Official Store",
    "isMall": true,
    "isGroupBuy": true,
    "groupBuyPrice": 121975,
    "groupBuyMinUsers": 3,
    "groupBuyCurrentUsers": 2,
    "groupBuyEndsAt": new Date(Date.now() + 86400000),
    "groupBuyTiers": [
      {
        "minUsers": 3,
        "price": 121975
      },
      {
        "minUsers": 5,
        "price": 114800
      }
    ]
  }
];

export const CATEGORIES = [
  { id: 'c_lix', name: 'Lix - Chăm Sóc Nhà Cửa', icon: 'Home' },
  { id: 'c_on1', name: 'On1 - Sạch Khuẩn', icon: 'ShieldCheck' },
  { id: 'c_colorkey', name: 'Colorkey - Mỹ Phẩm', icon: 'Sparkles' },
  { id: 'c_ongchava', name: 'Ông Chà Và - Gia Vị', icon: 'Utensils' },
  { id: 'c_okenki', name: 'Rong Biển & Ăn Vặt', icon: 'Cookie' },
  { id: 'c_bichchi', name: 'Thực Phẩm Tiện Lợi', icon: 'UtensilsCrossed' },
  { id: 'c_lof', name: 'Sữa & Thức Uống Lof', icon: 'CupSoda' },
  { id: 'c_other', name: 'Sản Phẩm Khác', icon: 'Package' },
];

export const MOCK_STORES: Store[] = [
  {
    "id": "st-001",
    "slug": "vcomm-quan-1",
    "name": "VComm Store Quận 1",
    "address": "123 Nguyễn Huệ, Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    "phone": "028 3821 1234",
    "description": "Cửa hàng trung tâm VComm tại TP. HCM, không gian trải nghiệm công nghệ hiện đại và mua sắm tiện lợi.",
    "openHours": "08:00 - 22:00",
    "latitude": 10.7741584,
    "longitude": 106.7027588,
    "productCount": 45
  },
  {
    "id": "st-002",
    "slug": "vcomm-hoan-kiem",
    "name": "VComm Store Hoàn Kiếm",
    "address": "45 Tràng Tiền, Tràng Tiền, Hoàn Kiếm, Hà Nội",
    "phone": "024 3934 5678",
    "description": "Trụ sở chính tại thủ đô Hà Nội, cung cấp đầy đủ các mặt hàng tiêu dùng, mỹ phẩm, thực phẩm gia vị Ông Chà Và.",
    "openHours": "08:00 - 22:00",
    "latitude": 21.025345,
    "longitude": 105.854098,
    "productCount": 50
  },
  {
    "id": "st-003",
    "slug": "vcomm-hai-chau",
    "name": "VComm Store Hải Châu",
    "address": "78 Bạch Đằng, Hải Châu 1, Hải Châu, Đà Nẵng",
    "phone": "0236 382 8888",
    "description": "Nằm dọc bờ sông Hàn thơ mộng, điểm đến quen thuộc của các tín đồ mua sắm miền Trung.",
    "openHours": "08:00 - 22:00",
    "latitude": 16.0678,
    "longitude": 108.2235,
    "productCount": 35
  }
];

export const COMPANY_INFO = {
  name: "CÔNG TY CỔ PHẦN CÔNG NGHỆ VCOMM",
  address: "Tầng 5, Tòa nhà Innovation, Công viên phần mềm Quang Trung, P. Tân Chánh Hiệp, Q.12, TP. Hồ Chí Minh",
  hotline: "1900 1234",
  email: "support@vcomm.vn",
  taxCode: "0101234567",
  representative: "Nguyễn Văn Thương",
  license: "Giấy chứng nhận đăng ký doanh nghiệp số 0101234567 do Sở Kế hoạch và Đầu tư TP.HCM cấp lần đầu ngày 01/01/2024",
};
