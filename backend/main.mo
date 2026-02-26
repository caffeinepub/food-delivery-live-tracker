import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import MixinStorage "blob-storage/Mixin";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import Migration "migration";

(with migration = Migration.run)
actor {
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

  let menuItems = Map.empty<Text, MenuItem>();
  let orders = Map.empty<Text, Order>();
  let userCarts = Map.empty<Principal, UserCart>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var accessControlState = AccessControl.initState();

  include MixinStorage();
  include MixinAuthorization(accessControlState);

  module Order {
    public func compare(a : Order, b : Order) : { #less; #equal; #greater } {
      Text.compare(a.id, b.id);
    };
  };

  var stripeConfig : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query func getMenuItems() : async [MenuItem] {
    menuItems.values().toArray();
  };

  public query func getMenuItemsByCategory(category : Category) : async [MenuItem] {
    menuItems.values().toArray().filter(func(item) { item.category == category });
  };

  public shared ({ caller }) func addMenuItem(item : MenuItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add menu items");
    };
    menuItems.add(item.id, item);
  };

  public shared ({ caller }) func removeMenuItem(menuItemId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove menu items");
    };
    menuItems.remove(menuItemId);
  };

  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their cart");
    };
    switch (userCarts.get(caller)) {
      case (null) { [] };
      case (?cart) { cart.items };
    };
  };

  public shared ({ caller }) func addToCart(item : CartItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add items to cart");
    };
    let currentCart = switch (userCarts.get(caller)) {
      case (null) { { user = caller; items = [] } };
      case (?cart) { cart };
    };

    let existingItem = currentCart.items.find(func(i) { i.menuItemId == item.menuItemId });
    let updatedItems = switch (existingItem) {
      case (?_) {
        currentCart.items.map(func(i) {
          if (i.menuItemId == item.menuItemId) { { i with quantity = i.quantity + item.quantity } } else { i };
        });
      };
      case (null) { currentCart.items.concat([item]) };
    };

    let updatedCart = { currentCart with items = updatedItems };
    userCarts.add(caller, updatedCart);
  };

  public shared ({ caller }) func updateCartItem(item : CartItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update their cart");
    };
    switch (userCarts.get(caller)) {
      case (null) { Runtime.trap("Item not found in cart") };
      case (?cart) {
        let updatedItems = cart.items.map(func(i) {
          if (i.menuItemId == item.menuItemId) { item } else { i };
        });
        let updatedCart = { cart with items = updatedItems };
        userCarts.add(caller, updatedCart);
      };
    };
  };

  public shared ({ caller }) func removeCartItem(menuItemId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove items from their cart");
    };
    switch (userCarts.get(caller)) {
      case (null) { Runtime.trap("Item not found in cart") };
      case (?cart) {
        let filteredItems = cart.items.filter(func(item) { item.menuItemId != menuItemId });
        userCarts.add(caller, { cart with items = filteredItems });
      };
    };
  };

  public shared ({ caller }) func checkout() : async Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can checkout");
    };
    let cart = switch (userCarts.get(caller)) {
      case (null) { Runtime.trap("Empty cart") };
      case (?cart) { cart };
    };

    let totalPrice = cart.items.foldLeft(
      0,
      func(sum, item) { sum + item.quantity * getMenuItemPrice(item.menuItemId) },
    );

    let newOrder = {
      id = generateOrderId();
      items = cart.items.concat([]);
      totalPrice;
      status = #orderPlaced;
      user = caller;
    };

    orders.add(newOrder.id, newOrder);
    userCarts.remove(caller);
    newOrder;
  };

  public shared ({ caller }) func getOrder(orderId : Text) : async Order {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (caller != order.user and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
    };
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = { order with status };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray().sort();
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their orders");
    };
    orders.values().toArray().filter(func(order) { order.user == caller }).sort();
  };

  func getMenuItemPrice(menuItemId : Text) : Nat {
    switch (menuItems.get(menuItemId)) {
      case (null) { 0 };
      case (?item) { item.price };
    };
  };

  func generateOrderId() : Text {
    (orders.size() + 1).toText();
  };
};
