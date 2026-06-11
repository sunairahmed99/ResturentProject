async function test() {
  const pk = 'pk_test_51Mh7VzHd2K7SQ05w5PvuvQG1jj2PmpmRsnKCVW2elVtm8iBhric8kMqS5C91QxHvdZ6N3n84Pjivr07dJTGGe9rb001V6576MS';
  try {
    const res = await fetch('https://api.stripe.com/v1/payment_methods', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${pk}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        type: 'card',
        'card[number]': '4242424242424242', // test card
        'card[exp_month]': '12',
        'card[exp_year]': '2030',
        'card[cvc]': '123'
      })
    });
    const data = await res.json();
    console.log("Publishable key response status:", res.status);
    console.log("Publishable key response data:", JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Test failed:", error);
  }
}
test();
