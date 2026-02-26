import Map "mo:core/Map";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Array "mo:core/Array";

module {
  type Category = {
    #burgers;
    #pizza;
    #drinks;
    #desserts;
    #sweets;
    #snacks;
  };

  type MenuItem = {
    id : Text;
    name : Text;
    description : Text;
    price : Nat;
    category : Category;
  };

  type CartItem = {
    menuItemId : Text;
    quantity : Nat;
  };

  type Order = {
    id : Text;
    items : [CartItem];
    totalPrice : Nat;
    status : OrderStatus;
    user : Principal;
  };

  type OrderStatus = {
    #orderPlaced;
    #preparing;
    #outForDelivery;
    #delivered;
    #paid;
  };

  type UserCart = {
    user : Principal;
    items : [CartItem];
  };

  type UserProfile = {
    name : Text;
  };

  type OldActor = {
    menuItems : Map.Map<Text, MenuItem>;
    orders : Map.Map<Text, Order>;
    userCarts : Map.Map<Principal, UserCart>;
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  type NewActor = {
    menuItems : Map.Map<Text, MenuItem>;
    orders : Map.Map<Text, Order>;
    userCarts : Map.Map<Principal, UserCart>;
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  public func run(old : OldActor) : NewActor {
    let newSweets = [
      {
        id = "kaju-pista-roll";
        name = "Kaju Pista Roll";
        description = "Mouth-watering Cashew and Pistachio rolls, a smooth textured delight. Delicious choice for kids parties.";
        price = 300;
        category = #sweets;
      },
      {
        id = "son-papdi";
        name = "Desi Ghee Son Papdi";
        description = "Flaky Squares made with gram flour, sugar, ghee, and a touch of rose water. Rich, soft, and aromatic treat.";
        price = 250;
        category = #sweets;
      },
      {
        id = "kaju-kalash";
        name = "Kaju Kalash";
        description = "Beautifully shaped cashew nut shells filled with nutty bite. Pleasant and festive treat for all occasions.";
        price = 280;
        category = #sweets;
      },
      {
        id = "mathura-peda";
        name = "Mathura Peda";
        description = "Soft cottage cheese sweet, rolled in castor sugar, dusted with cardamom for a refreshing taste.";
        price = 280;
        category = #sweets;
      },
      {
        id = "kaju-katori";
        name = "Kaju Katori";
        description = "Cashew shells filled with an assortment of nuts. Rich, creamy, and full of flavor.";
        price = 290;
        category = #sweets;
      },
      {
        id = "kalakand";
        name = "Kalakand";
        description = "Soft and creamy milk cake. Balanced in sweetness and texture, a favorite for many.";
        price = 310;
        category = #sweets;
      },
      {
        id = "kaccha-gola";
        name = "Kaccha Gola";
        description = "Sweetened yogurt balls, topped with crunchy almond flakes. Light and refreshing taste.";
        price = 280;
        category = #sweets;
      },
      {
        id = "doodh-laddu";
        name = "Doodh Laddu";
        description = "Rice flour and milk sweet, rolled with coconut shavings, slightly chewy and delicate.";
        price = 250;
        category = #sweets;
      },
    ];

    let newMenuItems = Map.fromArray<Text, MenuItem>(
      old.menuItems.toArray().concat(
        newSweets.map(
          func(item) { (item.id, item) }
        )
      )
    );

    { old with menuItems = newMenuItems };
  };
};
