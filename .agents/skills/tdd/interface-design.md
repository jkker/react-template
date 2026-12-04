# Interface Design for Testability

Good interfaces make testing natural. The interface is the test surface: tests should cross the same seam callers do.

1. **Accept dependencies, don't create them**

   ```typescript
   // Testable
   function processOrder(order, paymentGateway) {}

   // Hard to test
   function processOrder(order) {
     const gateway = new StripeGateway()
   }
   ```

2. **Return results, don't produce side effects**

   ```typescript
   // Testable
   function calculateDiscount(cart): Discount {}

   // Hard to test
   function applyDiscount(cart): void {
     cart.total -= discount
   }
   ```

3. **Small surface area**
   - Fewer methods = fewer tests needed
   - Fewer params = simpler test setup

4. **Pick the seam by dependency type**
   - In-process (pure logic, in-memory state): test through the interface directly, no adapter.
   - Local stand-in exists (in-memory store, fake timers): use it in the test; no port needed at the interface.
   - Remote but owned (your backend API): inject the transport as an adapter; tests use an in-memory one.
   - True external (third-party service): inject it as a port; tests provide a mock adapter (see [mocking.md](mocking.md)).
